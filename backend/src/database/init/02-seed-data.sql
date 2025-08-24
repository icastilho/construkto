-- Seed data for Construkto development environment
-- This script runs after the database schema is created

-- Only run in development environment
DO
$do$
BEGIN
    -- Check if we're in development (presence of development data)
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users' AND table_schema = 'public') THEN
        RETURN; -- Tables don't exist yet, skip seeding
    END IF;

    -- Insert development admin user
    INSERT INTO users (
        id,
        full_name,
        email,
        password_hash,
        phone,
        is_active,
        created_at,
        updated_at
    ) VALUES (
        uuid_generate_v4(),
        'Administrador Construkto',
        'admin@construkto.com.br',
        '$2b$12$LQv3c1yqBwlVHpPjrGNDVeWdo1QP.qOtGZOgUYTkqOSjbpf8.O2jm', -- password: admin123
        '+5511999999999',
        true,
        NOW(),
        NOW()
    ) ON CONFLICT (email) DO NOTHING;

    -- Insert sample project
    INSERT INTO projects (
        id,
        name,
        description,
        address,
        city,
        state,
        zip_code,
        budget,
        start_date,
        expected_end_date,
        status,
        user_id,
        created_at,
        updated_at
    ) VALUES (
        uuid_generate_v4(),
        'Casa Modelo Desenvolvimento',
        'Projeto de desenvolvimento para testes do sistema Construkto. Casa de 120m² com 3 quartos e 2 banheiros.',
        'Rua dos Desenvolvedores, 123',
        'São Paulo',
        'SP',
        '01234-567',
        250000.00,
        CURRENT_DATE - INTERVAL '30 days',
        CURRENT_DATE + INTERVAL '270 days',
        'Em Andamento',
        (SELECT id FROM users WHERE email = 'admin@construkto.com.br' LIMIT 1),
        NOW(),
        NOW()
    ) ON CONFLICT DO NOTHING;

    -- Insert sample construction phases
    WITH project_data AS (
        SELECT id as project_id FROM projects WHERE name = 'Casa Modelo Desenvolvimento' LIMIT 1
    )
    INSERT INTO phases (
        id,
        project_id,
        name,
        description,
        order_index,
        start_date,
        end_date,
        status,
        budget,
        created_at,
        updated_at
    )
    SELECT 
        uuid_generate_v4(),
        project_id,
        phase_name,
        phase_description,
        phase_order,
        start_date,
        end_date,
        phase_status,
        phase_budget,
        NOW(),
        NOW()
    FROM project_data,
    (VALUES 
        ('Fundação', 'Escavação, baldrame e fundações', 1, CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE - INTERVAL '15 days', 'Concluída', 50000.00),
        ('Estrutura', 'Pilares, vigas e laje', 2, CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE + INTERVAL '15 days', 'Em Andamento', 80000.00),
        ('Alvenaria', 'Levantamento de paredes e divisórias', 3, CURRENT_DATE + INTERVAL '10 days', CURRENT_DATE + INTERVAL '45 days', 'Pendente', 40000.00),
        ('Cobertura', 'Telhado e calhas', 4, CURRENT_DATE + INTERVAL '40 days', CURRENT_DATE + INTERVAL '60 days', 'Pendente', 25000.00),
        ('Instalações Elétricas', 'Fiação, tomadas e interruptores', 5, CURRENT_DATE + INTERVAL '50 days', CURRENT_DATE + INTERVAL '80 days', 'Pendente', 15000.00),
        ('Instalações Hidráulicas', 'Tubulações de água e esgoto', 6, CURRENT_DATE + INTERVAL '55 days', CURRENT_DATE + INTERVAL '85 days', 'Pendente', 12000.00),
        ('Acabamento', 'Pintura, pisos e azulejos', 7, CURRENT_DATE + INTERVAL '80 days', CURRENT_DATE + INTERVAL '120 days', 'Pendente', 35000.00),
        ('Finalização', 'Limpeza e entrega', 8, CURRENT_DATE + INTERVAL '115 days', CURRENT_DATE + INTERVAL '130 days', 'Pendente', 8000.00)
    ) AS phases_data(phase_name, phase_description, phase_order, start_date, end_date, phase_status, phase_budget)
    ON CONFLICT DO NOTHING;

    -- Insert sample materials
    WITH project_data AS (
        SELECT id as project_id FROM projects WHERE name = 'Casa Modelo Desenvolvimento' LIMIT 1
    )
    INSERT INTO materials (
        id,
        project_id,
        name,
        category,
        quantity,
        unit,
        unit_price,
        total_price,
        supplier,
        notes,
        minimum_stock,
        status,
        created_at,
        updated_at
    )
    SELECT 
        uuid_generate_v4(),
        project_id,
        material_name,
        material_category,
        quantity,
        unit,
        unit_price,
        quantity * unit_price,
        supplier,
        notes,
        min_stock,
        status,
        NOW(),
        NOW()
    FROM project_data,
    (VALUES 
        ('Cimento CP-II-E-32', 'Estrutural', 50, 'sacos', 28.50, 'Casa & Construção', 'Cimento para estrutura e fundação', 10, 'Em Estoque'),
        ('Tijolo Furado 8 Furos', 'Alvenaria', 2000, 'unidades', 0.65, 'Cerâmica São João', 'Tijolos para alvenaria estrutural', 200, 'Em Estoque'),
        ('Areia Média Lavada', 'Agregados', 15, 'm³', 45.00, 'Areia & Pedra Ltda', 'Areia para argamassa e concreto', 3, 'Pedido Feito'),
        ('Brita 1', 'Agregados', 10, 'm³', 55.00, 'Areia & Pedra Ltda', 'Brita para concreto', 2, 'Em Estoque'),
        ('Ferro 12mm CA-50', 'Estrutural', 500, 'kg', 6.80, 'Ferro & Aço Central', 'Vergalhões para estrutura', 50, 'Em Estoque'),
        ('Tinta Acrílica Branca', 'Acabamento', 12, 'latas', 45.90, 'Tintas & Cores', 'Tinta para pintura interna', 3, 'Pendente'),
        ('Fio Elétrico 2.5mm²', 'Elétrico', 300, 'metros', 3.20, 'Elétrica Central', 'Fio para circuitos de força', 50, 'Em Estoque'),
        ('Tubo PVC 100mm', 'Hidráulico', 20, 'barras', 32.00, 'Hidráulica Pro', 'Tubo para esgoto', 5, 'Em Estoque'),
        ('Piso Cerâmico 45x45', 'Acabamento', 80, 'm²', 28.90, 'Cerâmica Bela Vista', 'Piso para áreas internas', 10, 'Pendente'),
        ('Telha Cerâmica Portuguesa', 'Cobertura', 450, 'unidades', 1.85, 'Telhas do Norte', 'Telhas para cobertura', 50, 'Pedido Feito')
    ) AS materials_data(material_name, material_category, quantity, unit, unit_price, supplier, notes, min_stock, status)
    ON CONFLICT DO NOTHING;

    RAISE NOTICE 'Development seed data inserted successfully!';

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error inserting seed data: %', SQLERRM;
END
$do$;