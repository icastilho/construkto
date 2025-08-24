-- Reports and scheduling tables
-- Migration: 002_reports_schema.sql

-- Weekly reports table
CREATE TABLE IF NOT EXISTS weekly_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    project_name VARCHAR(255) NOT NULL,
    report_week VARCHAR(7) NOT NULL, -- YYYY-WW format
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Summary metrics (JSONB for flexibility)
    summary JSONB NOT NULL DEFAULT '{}',
    
    -- Phase progress data
    phases JSONB NOT NULL DEFAULT '[]',
    
    -- Financial summary
    budget JSONB NOT NULL DEFAULT '{}',
    
    -- Progress highlights
    highlights JSONB NOT NULL DEFAULT '{}',
    
    -- Photos and media
    media JSONB NOT NULL DEFAULT '{}',
    
    -- Schedule and timeline
    schedule JSONB NOT NULL DEFAULT '{}',
    
    -- Quality and safety
    quality JSONB NOT NULL DEFAULT '{}',
    
    -- Weather and external conditions
    conditions JSONB NOT NULL DEFAULT '{}',
    
    -- Recommendations and next steps
    recommendations JSONB NOT NULL DEFAULT '{}',
    
    -- Stakeholder summary
    stakeholder_summary JSONB NOT NULL DEFAULT '{}',
    
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Monthly reports table
CREATE TABLE IF NOT EXISTS monthly_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    project_name VARCHAR(255) NOT NULL,
    report_month VARCHAR(7) NOT NULL, -- YYYY-MM format
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Monthly overview
    overview JSONB NOT NULL DEFAULT '{}',
    
    -- Weekly breakdown
    weekly_breakdown JSONB NOT NULL DEFAULT '[]',
    
    -- Financial analysis
    financial_analysis JSONB NOT NULL DEFAULT '{}',
    
    -- Performance metrics
    performance JSONB NOT NULL DEFAULT '{}',
    
    -- Executive summary
    executive_summary JSONB NOT NULL DEFAULT '{}',
    
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Report templates table
CREATE TABLE IF NOT EXISTS report_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('weekly', 'monthly', 'milestone', 'custom')),
    description TEXT,
    sections JSONB NOT NULL DEFAULT '[]',
    is_default BOOLEAN DEFAULT false,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Report schedules table
CREATE TABLE IF NOT EXISTS report_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    template_id UUID REFERENCES report_templates(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('weekly', 'monthly')),
    frequency VARCHAR(100) NOT NULL, -- cron expression
    is_active BOOLEAN DEFAULT true,
    next_run TIMESTAMP WITH TIME ZONE NOT NULL,
    last_run TIMESTAMP WITH TIME ZONE,
    recipients JSONB NOT NULL DEFAULT '[]',
    settings JSONB NOT NULL DEFAULT '{}',
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Report analytics tracking
CREATE TABLE IF NOT EXISTS report_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID, -- Can reference either weekly or monthly reports
    report_type VARCHAR(50) NOT NULL CHECK (report_type IN ('weekly', 'monthly')),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    view_duration INTEGER, -- in seconds
    sections_viewed JSONB DEFAULT '[]',
    device_type VARCHAR(50),
    ip_address INET
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_weekly_reports_project_id ON weekly_reports(project_id);
CREATE INDEX IF NOT EXISTS idx_weekly_reports_user_id ON weekly_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_weekly_reports_report_week ON weekly_reports(report_week);
CREATE INDEX IF NOT EXISTS idx_weekly_reports_generated_at ON weekly_reports(generated_at DESC);

CREATE INDEX IF NOT EXISTS idx_monthly_reports_project_id ON monthly_reports(project_id);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_user_id ON monthly_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_report_month ON monthly_reports(report_month);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_generated_at ON monthly_reports(generated_at DESC);

CREATE INDEX IF NOT EXISTS idx_report_templates_user_id ON report_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_report_templates_type ON report_templates(type);
CREATE INDEX IF NOT EXISTS idx_report_templates_is_default ON report_templates(is_default) WHERE is_default = true;

CREATE INDEX IF NOT EXISTS idx_report_schedules_project_id ON report_schedules(project_id);
CREATE INDEX IF NOT EXISTS idx_report_schedules_user_id ON report_schedules(user_id);
CREATE INDEX IF NOT EXISTS idx_report_schedules_next_run ON report_schedules(next_run) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_report_schedules_is_active ON report_schedules(is_active);

CREATE INDEX IF NOT EXISTS idx_report_views_report_id ON report_views(report_id);
CREATE INDEX IF NOT EXISTS idx_report_views_user_id ON report_views(user_id);
CREATE INDEX IF NOT EXISTS idx_report_views_viewed_at ON report_views(viewed_at DESC);

-- GIN indexes for JSONB fields for efficient querying
CREATE INDEX IF NOT EXISTS idx_weekly_reports_summary_gin ON weekly_reports USING GIN (summary);
CREATE INDEX IF NOT EXISTS idx_weekly_reports_phases_gin ON weekly_reports USING GIN (phases);
CREATE INDEX IF NOT EXISTS idx_weekly_reports_budget_gin ON weekly_reports USING GIN (budget);

CREATE INDEX IF NOT EXISTS idx_monthly_reports_overview_gin ON monthly_reports USING GIN (overview);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_financial_analysis_gin ON monthly_reports USING GIN (financial_analysis);

CREATE INDEX IF NOT EXISTS idx_report_templates_sections_gin ON report_templates USING GIN (sections);
CREATE INDEX IF NOT EXISTS idx_report_schedules_recipients_gin ON report_schedules USING GIN (recipients);
CREATE INDEX IF NOT EXISTS idx_report_schedules_settings_gin ON report_schedules USING GIN (settings);

-- Triggers for updating timestamps
CREATE OR REPLACE FUNCTION update_reports_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_weekly_reports_updated_at
    BEFORE UPDATE ON weekly_reports
    FOR EACH ROW
    EXECUTE FUNCTION update_reports_updated_at();

CREATE TRIGGER update_monthly_reports_updated_at
    BEFORE UPDATE ON monthly_reports
    FOR EACH ROW
    EXECUTE FUNCTION update_reports_updated_at();

CREATE TRIGGER update_report_templates_updated_at
    BEFORE UPDATE ON report_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_reports_updated_at();

CREATE TRIGGER update_report_schedules_updated_at
    BEFORE UPDATE ON report_schedules
    FOR EACH ROW
    EXECUTE FUNCTION update_reports_updated_at();

-- Insert default report templates for Brazilian construction
INSERT INTO report_templates (name, type, description, sections, is_default, user_id)
SELECT 
    'Relatório Semanal Padrão',
    'weekly',
    'Modelo padrão para relatórios semanais de obra',
    '[
        {"id": "summary", "name": "Resumo Executivo", "order": 1, "enabled": true, "config": {}},
        {"id": "phases", "name": "Progresso por Fase", "order": 2, "enabled": true, "config": {}},
        {"id": "budget", "name": "Controle Orçamentário", "order": 3, "enabled": true, "config": {}},
        {"id": "photos", "name": "Registro Fotográfico", "order": 4, "enabled": true, "config": {}},
        {"id": "schedule", "name": "Cronograma", "order": 5, "enabled": true, "config": {}},
        {"id": "recommendations", "name": "Recomendações", "order": 6, "enabled": true, "config": {}}
    ]'::jsonb,
    true,
    id
FROM users 
WHERE email = 'admin@construkto.app'
ON CONFLICT DO NOTHING;

INSERT INTO report_templates (name, type, description, sections, is_default, user_id)
SELECT 
    'Relatório Mensal Executivo',
    'monthly',
    'Modelo padrão para relatórios mensais executivos',
    '[
        {"id": "overview", "name": "Visão Geral", "order": 1, "enabled": true, "config": {}},
        {"id": "financial", "name": "Análise Financeira", "order": 2, "enabled": true, "config": {}},
        {"id": "performance", "name": "Métricas de Performance", "order": 3, "enabled": true, "config": {}},
        {"id": "executive", "name": "Resumo Executivo", "order": 4, "enabled": true, "config": {}}
    ]'::jsonb,
    true,
    id
FROM users 
WHERE email = 'admin@construkto.app'
ON CONFLICT DO NOTHING;

-- Comments for documentation
COMMENT ON TABLE weekly_reports IS 'Weekly construction progress reports';
COMMENT ON TABLE monthly_reports IS 'Monthly construction summary reports';
COMMENT ON TABLE report_templates IS 'Customizable report templates';
COMMENT ON TABLE report_schedules IS 'Automated report generation schedules';
COMMENT ON TABLE report_views IS 'Analytics tracking for report views';

COMMENT ON COLUMN weekly_reports.report_week IS 'ISO week format YYYY-WW (e.g., 2024-15)';
COMMENT ON COLUMN monthly_reports.report_month IS 'Year-month format YYYY-MM (e.g., 2024-04)';
COMMENT ON COLUMN report_schedules.frequency IS 'Cron expression for scheduling (e.g., "0 8 * * 1" for Mondays at 8 AM)';
COMMENT ON COLUMN report_views.view_duration IS 'Time spent viewing report in seconds';