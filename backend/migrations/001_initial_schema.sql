-- Construkto Database Schema - Initial Migration
-- Single User Model for Construction Management System
-- Based on technical documentation requirements

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Single User Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User's Project Table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL DEFAULT 'Minha Obra',
    type VARCHAR(20) DEFAULT 'house' CHECK (type IN ('house', 'apartment', 'commercial')),
    total_budget DECIMAL(12,2) NOT NULL,
    start_date DATE NOT NULL,
    expected_end_date DATE,
    current_phase_id UUID,
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('planning', 'active', 'paused', 'completed', 'cancelled')),
    address TEXT,
    area_m2 DECIMAL(8,2),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Pre-defined Construction Phases
CREATE TABLE phases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    phase_order INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
    start_date DATE,
    completion_date DATE,
    expected_duration_days INTEGER,
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(project_id, phase_order)
);

-- Add foreign key constraint for current_phase_id
ALTER TABLE projects 
ADD CONSTRAINT fk_current_phase 
FOREIGN KEY (current_phase_id) REFERENCES phases(id);

-- Materials with OCR Data
CREATE TABLE materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES phases(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL CHECK (quantity > 0),
    unit VARCHAR(20) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    purchase_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'bought' CHECK (status IN ('planned', 'bought', 'used')),
    supplier VARCHAR(200),
    receipt_photo_url TEXT,
    ocr_confidence DECIMAL(3,2) CHECK (ocr_confidence >= 0 AND ocr_confidence <= 1),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Progress Photos
CREATE TABLE progress_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES phases(id) ON DELETE SET NULL,
    photo_url TEXT NOT NULL,
    thumbnail_url TEXT,
    caption TEXT,
    gps_latitude DECIMAL(10,8),
    gps_longitude DECIMAL(11,8),
    file_size INTEGER,
    mime_type VARCHAR(50),
    taken_at TIMESTAMP DEFAULT NOW(),
    uploaded_at TIMESTAMP DEFAULT NOW()
);

-- Auto-Generated Reports
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    report_type VARCHAR(20) DEFAULT 'weekly' CHECK (report_type IN ('weekly', 'monthly', 'custom')),
    title VARCHAR(200) NOT NULL,
    report_date DATE NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    pdf_url TEXT,
    html_content TEXT,
    data_snapshot JSONB,
    email_sent BOOLEAN DEFAULT FALSE,
    whatsapp_sent BOOLEAN DEFAULT FALSE,
    generated_at TIMESTAMP DEFAULT NOW()
);

-- Smart Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN ('budget_alert', 'timeline_delay', 'material_shortage', 'phase_complete', 'weekly_report', 'system_update')),
    priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    title VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    read_at TIMESTAMP,
    sent_at TIMESTAMP,
    delivery_method VARCHAR(20) DEFAULT 'app' CHECK (delivery_method IN ('app', 'email', 'whatsapp', 'push')),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Expenses tracking (separate from materials for other costs)
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    material_id UUID REFERENCES materials(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    description VARCHAR(200) NOT NULL,
    amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
    expense_date DATE NOT NULL,
    payment_method VARCHAR(30),
    supplier VARCHAR(200),
    receipt_url TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User sessions for JWT management
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    refresh_token_hash VARCHAR(255),
    device_info TEXT,
    ip_address INET,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    last_used_at TIMESTAMP DEFAULT NOW()
);

-- Password reset tokens
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Email verification tokens
CREATE TABLE email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Material categories lookup table
CREATE TABLE material_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    icon VARCHAR(20),
    color VARCHAR(7), -- Hex color
    keywords TEXT[], -- For OCR categorization
    created_at TIMESTAMP DEFAULT NOW()
);

-- Files storage table for Google Cloud Storage integration
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_url TEXT,
    file_path VARCHAR(500) NOT NULL, -- GCS path
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_type VARCHAR(20) NOT NULL CHECK (file_type IN ('progress_photo', 'receipt', 'document', 'profile_photo')),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES phases(id) ON DELETE SET NULL,
    material_id UUID REFERENCES materials(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    description TEXT,
    tags TEXT[], -- For categorization and search
    metadata JSONB, -- Additional metadata for different file types
    is_public BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Budget management table
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE UNIQUE,
    total_budget DECIMAL(12,2) NOT NULL,
    spent_amount DECIMAL(12,2) DEFAULT 0,
    remaining_amount DECIMAL(12,2) DEFAULT 0,
    budget_percentage_used DECIMAL(5,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'BRL',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Budget categories for organizing expenses
CREATE TABLE budget_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    budgeted_amount DECIMAL(12,2) NOT NULL,
    spent_amount DECIMAL(12,2) DEFAULT 0,
    remaining_amount DECIMAL(12,2) DEFAULT 0,
    percentage_used DECIMAL(5,2) DEFAULT 0,
    category_type VARCHAR(20) NOT NULL CHECK (category_type IN ('material', 'labor', 'equipment', 'permit', 'other')),
    icon VARCHAR(10),
    color VARCHAR(7),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Detailed expense tracking
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    category_id UUID REFERENCES budget_categories(id) ON DELETE SET NULL,
    material_id UUID REFERENCES materials(id) ON DELETE SET NULL,
    phase_id UUID REFERENCES phases(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    expense_date DATE NOT NULL,
    expense_type VARCHAR(20) NOT NULL CHECK (expense_type IN ('material', 'labor', 'equipment', 'permit', 'transport', 'food', 'other')),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'card', 'pix', 'bank_transfer', 'check', 'credit')),
    supplier VARCHAR(200),
    receipt_url TEXT,
    invoice_number VARCHAR(100),
    tags TEXT[],
    notes TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Budget alerts and notifications
CREATE TABLE budget_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    category_id UUID REFERENCES budget_categories(id) ON DELETE SET NULL,
    alert_type VARCHAR(30) NOT NULL CHECK (alert_type IN ('budget_exceeded', 'budget_warning', 'unusual_expense', 'budget_milestone')),
    severity VARCHAR(10) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    percentage DECIMAL(5,2),
    amount DECIMAL(12,2),
    threshold DECIMAL(5,2),
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Progress photo tracking
CREATE TABLE progress_photos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES phases(id) ON DELETE CASCADE,
    file_id UUID REFERENCES files(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    thumbnail_url TEXT,
    description TEXT,
    taken_at TIMESTAMP DEFAULT NOW(),
    location JSONB, -- {latitude, longitude, address}
    metadata JSONB, -- {weather, workers, equipment, materials, quality, notes}
    tags TEXT[],
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Progress updates tracking
CREATE TABLE progress_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    phase_id UUID REFERENCES phases(id) ON DELETE CASCADE,
    previous_percentage INTEGER NOT NULL,
    new_percentage INTEGER NOT NULL,
    description TEXT,
    photo_ids UUID[], -- Array of progress_photos.id
    estimated_completion DATE,
    workers_count INTEGER,
    hours_worked DECIMAL(4,2),
    material_used JSONB, -- Array of {materialId, quantity, unit}
    quality_check JSONB, -- {passed, score, issues[], inspector}
    weather_conditions JSONB, -- {condition, temperature, suitable}
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert default material categories
INSERT INTO material_categories (name, icon, color, keywords) VALUES
('Material de Construção', '🏗️', '#f59e0b', ARRAY['cimento', 'tijolo', 'bloco', 'areia', 'brita', 'cal', 'argamassa', 'ferro', 'aço']),
('Instalações', '⚡', '#3b82f6', ARRAY['fio', 'cabo', 'cano', 'tubo', 'registro', 'torneira', 'chuveiro', 'elétrica', 'hidráulica']),
('Acabamentos', '🎨', '#10b981', ARRAY['tinta', 'piso', 'azulejo', 'cerâmica', 'porta', 'janela', 'vidro', 'madeira']),
('Ferramentas', '🔧', '#8b5cf6', ARRAY['furadeira', 'martelo', 'parafuso', 'prego', 'serra', 'broca', 'chave']),
('Mão de Obra', '👷', '#ef4444', ARRAY['pedreiro', 'servente', 'eletricista', 'encanador', 'pintor', 'azulejista']),
('Outros', '📦', '#6b7280', ARRAY['diversos', 'outros', 'geral']);

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_phases_project_id ON phases(project_id);
CREATE INDEX idx_phases_order ON phases(project_id, phase_order);
CREATE INDEX idx_materials_project_id ON materials(project_id);
CREATE INDEX idx_materials_category ON materials(category);
CREATE INDEX idx_materials_status ON materials(status);
CREATE INDEX idx_materials_purchase_date ON materials(purchase_date);
CREATE INDEX idx_progress_photos_project_id ON progress_photos(project_id);
CREATE INDEX idx_progress_photos_phase_id ON progress_photos(phase_id);
CREATE INDEX idx_progress_photos_taken_at ON progress_photos(taken_at);
CREATE INDEX idx_reports_project_id ON reports(project_id);
CREATE INDEX idx_reports_date ON reports(report_date);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, read_at);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_expenses_project_id ON expenses(project_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at);
CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_expires ON password_reset_tokens(expires_at);
CREATE INDEX idx_email_verification_tokens_user_id ON email_verification_tokens(user_id);
CREATE INDEX idx_email_verification_tokens_token ON email_verification_tokens(token);
CREATE INDEX idx_email_verification_tokens_expires ON email_verification_tokens(expires_at);
CREATE INDEX idx_files_user_id ON files(user_id);
CREATE INDEX idx_files_project_id ON files(project_id);
CREATE INDEX idx_files_phase_id ON files(phase_id);
CREATE INDEX idx_files_material_id ON files(material_id);
CREATE INDEX idx_files_type ON files(file_type);
CREATE INDEX idx_files_uploaded_at ON files(uploaded_at);
CREATE INDEX idx_files_tags ON files USING GIN(tags);
CREATE INDEX idx_budgets_project_id ON budgets(project_id);
CREATE INDEX idx_budget_categories_project_id ON budget_categories(project_id);
CREATE INDEX idx_budget_categories_type ON budget_categories(category_type);
CREATE INDEX idx_expenses_project_id ON expenses(project_id);
CREATE INDEX idx_expenses_category_id ON expenses(category_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date);
CREATE INDEX idx_expenses_amount ON expenses(amount);
CREATE INDEX idx_expenses_type ON expenses(expense_type);
CREATE INDEX idx_expenses_payment_method ON expenses(payment_method);
CREATE INDEX idx_expenses_verified ON expenses(is_verified);
CREATE INDEX idx_expenses_tags ON expenses USING GIN(tags);
CREATE INDEX idx_budget_alerts_project_id ON budget_alerts(project_id);
CREATE INDEX idx_budget_alerts_type ON budget_alerts(alert_type);
CREATE INDEX idx_budget_alerts_severity ON budget_alerts(severity);
CREATE INDEX idx_budget_alerts_read ON budget_alerts(is_read);
CREATE INDEX idx_progress_photos_project_id ON progress_photos(project_id);
CREATE INDEX idx_progress_photos_phase_id ON progress_photos(phase_id);
CREATE INDEX idx_progress_photos_taken_at ON progress_photos(taken_at);
CREATE INDEX idx_progress_photos_tags ON progress_photos USING GIN(tags);
CREATE INDEX idx_progress_photos_location ON progress_photos USING GIN(location);
CREATE INDEX idx_progress_updates_project_id ON progress_updates(project_id);
CREATE INDEX idx_progress_updates_phase_id ON progress_updates(phase_id);
CREATE INDEX idx_progress_updates_created_at ON progress_updates(created_at);
CREATE INDEX idx_progress_updates_percentage ON progress_updates(new_percentage);

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_phases_updated_at BEFORE UPDATE ON phases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_materials_updated_at BEFORE UPDATE ON materials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_files_updated_at BEFORE UPDATE ON files FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_budgets_updated_at BEFORE UPDATE ON budgets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_budget_categories_updated_at BEFORE UPDATE ON budget_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_expenses_updated_at BEFORE UPDATE ON expenses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_progress_photos_updated_at BEFORE UPDATE ON progress_photos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_progress_updates_updated_at BEFORE UPDATE ON progress_updates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create default phases when project is created
CREATE OR REPLACE FUNCTION create_default_phases()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO phases (project_id, name, description, phase_order, expected_duration_days) VALUES
    (NEW.id, 'Fundação e Estrutura', 'Escavação, fundação, pilares e vigas', 1, 30),
    (NEW.id, 'Alvenaria e Telhado', 'Construção de paredes e cobertura', 2, 45),
    (NEW.id, 'Instalações', 'Elétrica, hidráulica e outros sistemas', 3, 25),
    (NEW.id, 'Acabamentos', 'Pisos, pintura, revestimentos e detalhes', 4, 40),
    (NEW.id, 'Finalização', 'Limpeza final e entrega', 5, 10);
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to create default phases
CREATE TRIGGER create_project_phases AFTER INSERT ON projects FOR EACH ROW EXECUTE FUNCTION create_default_phases();

-- Function to automatically update project progress based on phase completion
CREATE OR REPLACE FUNCTION update_project_progress()
RETURNS TRIGGER AS $$
DECLARE
    total_phases INTEGER;
    completed_phases INTEGER;
    new_progress INTEGER;
BEGIN
    -- Count total and completed phases for the project
    SELECT COUNT(*) INTO total_phases FROM phases WHERE project_id = NEW.project_id;
    SELECT COUNT(*) INTO completed_phases FROM phases WHERE project_id = NEW.project_id AND status = 'completed';
    
    -- Calculate progress percentage
    new_progress := ROUND((completed_phases::DECIMAL / total_phases) * 100);
    
    -- Update project progress
    UPDATE projects 
    SET progress_percentage = new_progress,
        updated_at = NOW()
    WHERE id = NEW.project_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to update project progress when phase status changes
CREATE TRIGGER update_progress_on_phase_change AFTER UPDATE ON phases FOR EACH ROW 
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION update_project_progress();

-- Add comments for documentation
COMMENT ON TABLE users IS 'Single user table for property owners managing construction projects';
COMMENT ON TABLE projects IS 'Construction projects with budget and timeline tracking';
COMMENT ON TABLE phases IS 'Pre-defined construction phases with progress tracking';
COMMENT ON TABLE materials IS 'Materials purchased with OCR integration support';
COMMENT ON TABLE progress_photos IS 'Photo documentation of construction progress';
COMMENT ON TABLE reports IS 'Auto-generated weekly/monthly reports';
COMMENT ON TABLE notifications IS 'Smart notifications for alerts and updates';
COMMENT ON TABLE expenses IS 'All project expenses including materials and labor';
COMMENT ON TABLE user_sessions IS 'JWT session management';
COMMENT ON TABLE material_categories IS 'Predefined categories for automatic material classification';