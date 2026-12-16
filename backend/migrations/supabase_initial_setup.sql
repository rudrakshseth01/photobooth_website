BEGIN;

CREATE TABLE alembic_version (
    version_num VARCHAR(32) NOT NULL, 
    CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)
);

-- Running upgrade  -> 0001_initial

CREATE TABLE admin_users (
    id UUID NOT NULL, 
    email VARCHAR(255) NOT NULL, 
    full_name VARCHAR(150) NOT NULL, 
    password_hash VARCHAR(255) NOT NULL, 
    role VARCHAR(50) NOT NULL, 
    is_active BOOLEAN NOT NULL, 
    last_login_at TIMESTAMP WITH TIME ZONE, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_admin_users_email ON admin_users (email);

CREATE TABLE admin_sessions (
    id UUID NOT NULL, 
    admin_user_id UUID NOT NULL, 
    token_hash VARCHAR(128) NOT NULL, 
    csrf_token VARCHAR(128) NOT NULL, 
    ip_address VARCHAR(64), 
    user_agent TEXT, 
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    revoked_at TIMESTAMP WITH TIME ZONE, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(admin_user_id) REFERENCES admin_users (id) ON DELETE CASCADE
);

CREATE INDEX ix_admin_sessions_admin_user_id ON admin_sessions (admin_user_id);

CREATE UNIQUE INDEX ix_admin_sessions_token_hash ON admin_sessions (token_hash);

CREATE TABLE booth_units (
    id UUID NOT NULL, 
    name VARCHAR(120) NOT NULL, 
    code VARCHAR(40) NOT NULL, 
    is_active BOOLEAN NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    UNIQUE (code)
);

CREATE TABLE business_settings (
    id UUID NOT NULL, 
    key VARCHAR(120) NOT NULL, 
    value JSONB NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_business_settings_key ON business_settings (key);

CREATE TABLE hardware_products (
    id UUID NOT NULL, 
    name VARCHAR(180) NOT NULL, 
    slug VARCHAR(180) NOT NULL, 
    tagline VARCHAR(255), 
    description TEXT NOT NULL, 
    specifications JSONB NOT NULL, 
    configurations JSONB NOT NULL, 
    accessories JSONB NOT NULL, 
    camera_options JSONB NOT NULL, 
    printer_options JSONB NOT NULL, 
    display_options JSONB NOT NULL, 
    software_compatibility TEXT, 
    warranty_info TEXT, 
    customization_info TEXT, 
    is_published BOOLEAN NOT NULL, 
    display_order INTEGER NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id)
);

CREATE INDEX ix_hardware_products_display_order ON hardware_products (display_order);

CREATE INDEX ix_hardware_products_is_published ON hardware_products (is_published);

CREATE UNIQUE INDEX ix_hardware_products_slug ON hardware_products (slug);

CREATE TABLE hardware_product_images (
    id UUID NOT NULL, 
    product_id UUID NOT NULL, 
    image_url VARCHAR(1024) NOT NULL, 
    alt_text VARCHAR(255) NOT NULL, 
    is_primary BOOLEAN NOT NULL, 
    display_order INTEGER NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(product_id) REFERENCES hardware_products (id) ON DELETE CASCADE
);

CREATE INDEX ix_hardware_product_images_product_id ON hardware_product_images (product_id);

CREATE TABLE enquiries (
    id UUID NOT NULL, 
    reference_number VARCHAR(40) NOT NULL, 
    category VARCHAR(20) NOT NULL, 
    full_name VARCHAR(150) NOT NULL, 
    email VARCHAR(255) NOT NULL, 
    phone VARCHAR(40) NOT NULL, 
    status VARCHAR(50) NOT NULL, 
    follow_up_date DATE, 
    availability_flagged BOOLEAN NOT NULL, 
    source_page VARCHAR(120), 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id)
);

CREATE INDEX ix_enquiries_category ON enquiries (category);

CREATE INDEX ix_enquiries_created_at ON enquiries (created_at);

CREATE INDEX ix_enquiries_email ON enquiries (email);

CREATE INDEX ix_enquiries_follow_up_date ON enquiries (follow_up_date);

CREATE UNIQUE INDEX ix_enquiries_reference_number ON enquiries (reference_number);

CREATE INDEX ix_enquiries_status ON enquiries (status);

CREATE TABLE hardware_enquiries (
    enquiry_id UUID NOT NULL, 
    product_id UUID, 
    product_name_snapshot VARCHAR(180) NOT NULL, 
    quantity INTEGER NOT NULL, 
    delivery_city VARCHAR(120) NOT NULL, 
    delivery_state VARCHAR(120) NOT NULL, 
    business_name VARCHAR(180), 
    preferred_configuration VARCHAR(180), 
    camera_requirements VARCHAR(255), 
    printer_requirements VARCHAR(255), 
    display_requirements VARCHAR(255), 
    customization_notes TEXT, 
    purchase_timeline VARCHAR(120), 
    additional_notes TEXT, 
    PRIMARY KEY (enquiry_id), 
    FOREIGN KEY(enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE, 
    FOREIGN KEY(product_id) REFERENCES hardware_products (id) ON DELETE SET NULL
);

CREATE TABLE event_enquiries (
    enquiry_id UUID NOT NULL, 
    event_type VARCHAR(100) NOT NULL, 
    event_date DATE NOT NULL, 
    city VARCHAR(120) NOT NULL, 
    venue VARCHAR(255) NOT NULL, 
    guest_count INTEGER NOT NULL, 
    event_time VARCHAR(60), 
    duration_hours INTEGER, 
    booth_preference VARCHAR(120), 
    print_requirements VARCHAR(180), 
    digital_sharing VARCHAR(180), 
    additional_notes TEXT, 
    PRIMARY KEY (enquiry_id), 
    FOREIGN KEY(enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE
);

CREATE INDEX ix_event_enquiries_event_date ON event_enquiries (event_date);

CREATE TABLE enquiry_notes (
    id UUID NOT NULL, 
    enquiry_id UUID NOT NULL, 
    author_id UUID, 
    author_name VARCHAR(150) NOT NULL, 
    content TEXT NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(author_id) REFERENCES admin_users (id) ON DELETE SET NULL, 
    FOREIGN KEY(enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE
);

CREATE INDEX ix_enquiry_notes_enquiry_id ON enquiry_notes (enquiry_id);

CREATE TABLE enquiry_activity_logs (
    id UUID NOT NULL, 
    enquiry_id UUID NOT NULL, 
    actor_id UUID, 
    actor_name VARCHAR(150) NOT NULL, 
    action VARCHAR(100) NOT NULL, 
    details JSONB NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(actor_id) REFERENCES admin_users (id) ON DELETE SET NULL, 
    FOREIGN KEY(enquiry_id) REFERENCES enquiries (id) ON DELETE CASCADE
);

CREATE INDEX ix_enquiry_activity_logs_enquiry_id ON enquiry_activity_logs (enquiry_id);

CREATE TABLE event_date_blocks (
    id UUID NOT NULL, 
    booth_unit_id UUID, 
    start_date DATE NOT NULL, 
    end_date DATE NOT NULL, 
    block_type VARCHAR(40) NOT NULL, 
    internal_reason TEXT NOT NULL, 
    created_by_id UUID, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    CONSTRAINT ck_event_date_blocks_range CHECK (end_date >= start_date), 
    FOREIGN KEY(booth_unit_id) REFERENCES booth_units (id) ON DELETE SET NULL, 
    FOREIGN KEY(created_by_id) REFERENCES admin_users (id) ON DELETE SET NULL
);

CREATE INDEX ix_event_date_blocks_end_date ON event_date_blocks (end_date);

CREATE INDEX ix_event_date_blocks_start_date ON event_date_blocks (start_date);

CREATE TABLE event_date_holds (
    id UUID NOT NULL, 
    booth_unit_id UUID, 
    enquiry_id UUID, 
    event_date DATE NOT NULL, 
    status VARCHAR(20) NOT NULL, 
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    internal_notes TEXT, 
    created_by_id UUID, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(booth_unit_id) REFERENCES booth_units (id) ON DELETE SET NULL, 
    FOREIGN KEY(created_by_id) REFERENCES admin_users (id) ON DELETE SET NULL, 
    FOREIGN KEY(enquiry_id) REFERENCES enquiries (id) ON DELETE SET NULL
);

CREATE INDEX ix_event_date_holds_enquiry_id ON event_date_holds (enquiry_id);

CREATE INDEX ix_event_date_holds_event_date ON event_date_holds (event_date);

CREATE INDEX ix_event_date_holds_status ON event_date_holds (status);

CREATE UNIQUE INDEX uq_active_hold_per_date ON event_date_holds (event_date) WHERE status = 'active';

CREATE TABLE event_bookings (
    id UUID NOT NULL, 
    booth_unit_id UUID, 
    enquiry_id UUID, 
    hold_id UUID, 
    event_date DATE NOT NULL, 
    customer_name VARCHAR(150) NOT NULL, 
    customer_email VARCHAR(255) NOT NULL, 
    customer_phone VARCHAR(40) NOT NULL, 
    event_type VARCHAR(100) NOT NULL, 
    city VARCHAR(120) NOT NULL, 
    venue VARCHAR(255) NOT NULL, 
    advance_verified BOOLEAN NOT NULL, 
    written_confirmation_issued BOOLEAN NOT NULL, 
    status VARCHAR(20) NOT NULL, 
    internal_notes TEXT, 
    confirmed_by_id UUID, 
    confirmed_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(booth_unit_id) REFERENCES booth_units (id) ON DELETE SET NULL, 
    FOREIGN KEY(confirmed_by_id) REFERENCES admin_users (id) ON DELETE SET NULL, 
    FOREIGN KEY(enquiry_id) REFERENCES enquiries (id) ON DELETE SET NULL, 
    FOREIGN KEY(hold_id) REFERENCES event_date_holds (id) ON DELETE SET NULL
);

CREATE INDEX ix_event_bookings_enquiry_id ON event_bookings (enquiry_id);

CREATE INDEX ix_event_bookings_event_date ON event_bookings (event_date);

CREATE INDEX ix_event_bookings_status ON event_bookings (status);

CREATE UNIQUE INDEX uq_confirmed_booking_per_date ON event_bookings (event_date) WHERE status = 'confirmed';

CREATE TABLE notification_logs (
    id UUID NOT NULL, 
    enquiry_id UUID, 
    channel VARCHAR(30) NOT NULL, 
    recipient VARCHAR(255) NOT NULL, 
    subject VARCHAR(255) NOT NULL, 
    status VARCHAR(30) NOT NULL, 
    error_message TEXT, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(enquiry_id) REFERENCES enquiries (id) ON DELETE SET NULL
);

CREATE INDEX ix_notification_logs_enquiry_id ON notification_logs (enquiry_id);

INSERT INTO alembic_version (version_num) VALUES ('0001_initial') RETURNING alembic_version.version_num;

-- Running upgrade 0001_initial -> 0002_supabase_rls

ALTER TABLE "admin_users" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "admin_sessions" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "booth_units" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "business_settings" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "hardware_products" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "hardware_product_images" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "enquiries" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "hardware_enquiries" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "event_enquiries" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "enquiry_notes" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "enquiry_activity_logs" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "event_date_blocks" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "event_date_holds" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "event_bookings" ENABLE ROW LEVEL SECURITY;;

ALTER TABLE "notification_logs" ENABLE ROW LEVEL SECURITY;;

UPDATE alembic_version SET version_num='0002_supabase_rls' WHERE alembic_version.version_num = '0001_initial';

COMMIT;

