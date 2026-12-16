import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { StatusPill } from "@/components/ui/StatusPill";
import { AdminGuard } from "@/features/admin/components/AdminGuard";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { adminApi } from "@/services/adminApi";

function ProductsContent() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const { data: products, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-hardware-products"],
    queryFn: adminApi.listHardwareProducts,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      adminApi.createHardwareProduct({
        name,
        slug,
        tagline: tagline || null,
        description,
        specifications: {},
        configurations: [],
        accessories: [],
        camera_options: [],
        printer_options: [],
        display_options: [],
        is_published: isPublished,
        display_order: (products?.length || 0) + 1,
        images: imageUrl
          ? [{ image_url: imageUrl, alt_text: name, is_primary: true, display_order: 0 }]
          : [],
      }),
    onSuccess: () => {
      setName("");
      setSlug("");
      setTagline("");
      setDescription("");
      setImageUrl("");
      queryClient.invalidateQueries({ queryKey: ["admin-hardware-products"] });
      queryClient.invalidateQueries({ queryKey: ["public-hardware-products"] });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: ({ id, next }: { id: string; next: boolean }) =>
      adminApi.updateHardwareProduct(id, { is_published: next }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-hardware-products"] });
      queryClient.invalidateQueries({ queryKey: ["public-hardware-products"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteHardwareProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-hardware-products"] });
      queryClient.invalidateQueries({ queryKey: ["public-hardware-products"] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-border bg-card p-6 space-y-4"
      >
        <h2 className="font-display text-2xl">Add Hardware Model</h2>
        {createMutation.isError ? (
          <ErrorState
            surface="light"
            message={
              createMutation.error instanceof Error
                ? createMutation.error.message
                : "Failed to create product"
            }
          />
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            surface="light"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) {
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "")
                );
              }
            }}
            placeholder="Product Name"
          />
          <Input
            surface="light"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="url-slug"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            surface="light"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Short tagline (optional)"
          />
          <Input
            surface="light"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Primary image URL (optional)"
          />
        </div>
        <Textarea
          surface="light"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Product description (at least 10 characters)..."
        />
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Publish immediately
          </label>
          <Button type="submit" size="sm" disabled={createMutation.isPending}>
            <Plus className="size-4" />
            Create Product
          </Button>
        </div>
      </form>

      {isLoading ? <LoadingState label="Loading hardware products..." /> : null}
      {isError ? (
        <ErrorState
          surface="light"
          message="Failed to load hardware products."
          onRetry={() => refetch()}
        />
      ) : null}

      {products ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-border bg-card p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl">{p.name}</h3>
                    <p className="font-mono text-xs text-muted-foreground">/{p.slug}</p>
                  </div>
                  <StatusPill
                    surface="light"
                    tone={p.is_published ? "ok" : "idle"}
                    label={p.is_published ? "Published" : "Draft"}
                  />
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <Button
                  size="sm"
                  variant="secondaryLight"
                  onClick={() =>
                    togglePublishMutation.mutate({ id: p.id, next: !p.is_published })
                  }
                >
                  {p.is_published ? "Unpublish" : "Publish"}
                </Button>
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(p.id)}
                  aria-label={`Delete ${p.name}`}
                  className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800"
                >
                  <Trash2 className="size-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function AdminProductsPage() {
  useDocumentMeta("Hardware Products", "Manage commercial photo booth hardware catalogue.");
  return <AdminGuard title="Hardware Products">{() => <ProductsContent />}</AdminGuard>;
}
