-- Tablas derivadas de backend/mocks/datosFicticios.json
-- Clave común: dominio. Script repetible sin borrar datos existentes.

CREATE TABLE IF NOT EXISTS empresas (dominio TEXT PRIMARY KEY, razon_social TEXT NOT NULL, provincia TEXT, sector TEXT, cnae TEXT, forma_juridica TEXT, empleados INTEGER, facturacion_eur NUMERIC, fuente_facturacion TEXT, crecimiento_ventas NUMERIC, resultado_eur NUMERIC, origen TEXT, actualizado_en DATE);
CREATE TABLE IF NOT EXISTS senales (dominio TEXT PRIMARY KEY REFERENCES empresas(dominio) ON UPDATE CASCADE ON DELETE CASCADE, escaneado_en DATE NOT NULL, proveedor_correo TEXT, pasarela TEXT, mx_principal TEXT, grupo_hornet BOOLEAN, grupo_hornet_spf BOOLEAN, spf_existe BOOLEAN, spf_estricto BOOLEAN, spf_incluye_m365 BOOLEAN, spf_incluye_google BOOLEAN, spf_n_servicios INTEGER, spf_servicios_seguridad JSONB NOT NULL DEFAULT '[]'::jsonb, dmarc_politica TEXT, dmarc_pct INTEGER, m365_verificado BOOLEAN, tenant_tipo TEXT, autodiscover TEXT, intune BOOLEAN, teams BOOLEAN, adfs BOOLEAN, competidor_awareness BOOLEAN, competidor_dmarc BOOLEAN);
CREATE TABLE IF NOT EXISTS puntuaciones (dominio TEXT NOT NULL REFERENCES empresas(dominio) ON UPDATE CASCADE ON DELETE CASCADE, calculado_en DATE NOT NULL, escaneado_en DATE NOT NULL, producto TEXT NOT NULL, nota INTEGER NOT NULL, motivos JSONB NOT NULL DEFAULT '[]'::jsonb, version_reglas TEXT, PRIMARY KEY (dominio, calculado_en, producto));
CREATE TABLE IF NOT EXISTS recomendaciones (dominio TEXT NOT NULL REFERENCES empresas(dominio) ON UPDATE CASCADE ON DELETE CASCADE, calculado_en DATE NOT NULL, escaneado_en DATE NOT NULL, estado TEXT NOT NULL, nba TEXT, siguientes_productos JSONB NOT NULL DEFAULT '[]'::jsonb, plan_recomendado TEXT, prob_venta NUMERIC, lead_score INTEGER, segmento TEXT, version_modelo TEXT, PRIMARY KEY (dominio, calculado_en));
CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY, dominio TEXT NOT NULL REFERENCES empresas(dominio) ON UPDATE CASCADE ON DELETE CASCADE, fecha DATE NOT NULL, tipo TEXT NOT NULL, detalle TEXT, nota_antes INTEGER, nota_despues INTEGER);
CREATE TABLE IF NOT EXISTS resultados_llamadas (id INTEGER PRIMARY KEY, dominio TEXT NOT NULL REFERENCES empresas(dominio) ON UPDATE CASCADE ON DELETE CASCADE, fecha DATE NOT NULL, producto_ofrecido TEXT, resultado TEXT, comercial TEXT, notas TEXT);

INSERT INTO empresas (dominio, razon_social, provincia, sector, cnae, forma_juridica, empleados, facturacion_eur, fuente_facturacion, crecimiento_ventas, resultado_eur, origen, actualizado_en)
VALUES
('croda.com', 'CRODA IBERICA S.A.U.', 'Barcelona', 'C', '2059', 'Sociedad anónima unipersonal', NULL, 170600000, 'importe_publicado', 7.58, 3820120, 'real', '2026-12-10'),
('dialenga.com', 'SINGULAR PEOPLE EUROPE SLU', 'Madrid', 'J', '6210', 'Sociedad limitada unipersonal', NULL, 72140000, 'estimada_por_puesto', 22.25, NULL, 'real', '2026-12-10'),
('nokselspain.com', 'NOKSEL ESPAÑA SA', 'Madrid', 'C', '2420', 'Sociedad anónima', NULL, 110800000, 'importe_publicado', 23.16, 11375517, 'real', '2026-12-10'),
('himoinsa.com', 'HIMOINSA SL', 'Madrid', 'G46', '4664', 'Sociedad limitada', NULL, 244300000, 'importe_publicado', 8.39, 22398669, 'real', '2026-12-10'),
('rvgrup.com', 'RESIDENCIAL TIBIDABO SA', 'Barcelona', 'R', '9200', 'Sociedad anónima unipersonal', NULL, 53700000, 'estimada_por_puesto', 2.17, NULL, 'real', '2026-12-10')
ON CONFLICT (dominio) DO UPDATE SET razon_social=EXCLUDED.razon_social, provincia=EXCLUDED.provincia, sector=EXCLUDED.sector, cnae=EXCLUDED.cnae, forma_juridica=EXCLUDED.forma_juridica, empleados=EXCLUDED.empleados, facturacion_eur=EXCLUDED.facturacion_eur, fuente_facturacion=EXCLUDED.fuente_facturacion, crecimiento_ventas=EXCLUDED.crecimiento_ventas, resultado_eur=EXCLUDED.resultado_eur, origen=EXCLUDED.origen, actualizado_en=EXCLUDED.actualizado_en;

INSERT INTO senales (dominio, escaneado_en, proveedor_correo, pasarela, mx_principal, grupo_hornet, grupo_hornet_spf, spf_existe, spf_estricto, spf_incluye_m365, spf_incluye_google, spf_n_servicios, spf_servicios_seguridad, dmarc_politica, dmarc_pct, m365_verificado, tenant_tipo, autodiscover, intune, teams, adfs, competidor_awareness, competidor_dmarc)
VALUES
('croda.com', '2026-12-10', 'm365', NULL, 'croda-com.mail.protection.outlook.com', FALSE, FALSE, TRUE, TRUE, TRUE, FALSE, 8, '[]'::jsonb, 'reject', 100, FALSE, 'managed', 'm365', FALSE, FALSE, FALSE, FALSE, FALSE),
('dialenga.com', '2026-12-10', 'google', NULL, 'aspmx.l.google.com', FALSE, FALSE, TRUE, FALSE, FALSE, TRUE, 3, '[]'::jsonb, 'reject', 100, FALSE, 'unknown', 'm365', FALSE, FALSE, FALSE, FALSE, FALSE),
('nokselspain.com', '2026-12-10', 'otro', NULL, 'mx.uzmanposta.com', FALSE, FALSE, TRUE, TRUE, FALSE, FALSE, 1, '[]'::jsonb, 'quarantine', 100, TRUE, 'managed', 'no_existe', FALSE, FALSE, FALSE, FALSE, FALSE),
('himoinsa.com', '2026-12-10', 'pasarela', 'hornetsecurity', 'mx01.hornetsecurity.com', TRUE, TRUE, TRUE, TRUE, TRUE, FALSE, 3, '["hornetsecurity","knowbe4"]'::jsonb, 'quarantine', 100, TRUE, 'federated', 'm365', TRUE, FALSE, TRUE, TRUE, FALSE),
('rvgrup.com', '2026-12-10', 'sin_mx', NULL, NULL, FALSE, FALSE, FALSE, FALSE, FALSE, FALSE, 0, '[]'::jsonb, 'none', 100, FALSE, 'unknown', 'no_existe', FALSE, FALSE, FALSE, FALSE, FALSE)
ON CONFLICT (dominio) DO UPDATE SET escaneado_en=EXCLUDED.escaneado_en, proveedor_correo=EXCLUDED.proveedor_correo, pasarela=EXCLUDED.pasarela, mx_principal=EXCLUDED.mx_principal, grupo_hornet=EXCLUDED.grupo_hornet, grupo_hornet_spf=EXCLUDED.grupo_hornet_spf, spf_existe=EXCLUDED.spf_existe, spf_estricto=EXCLUDED.spf_estricto, spf_incluye_m365=EXCLUDED.spf_incluye_m365, spf_incluye_google=EXCLUDED.spf_incluye_google, spf_n_servicios=EXCLUDED.spf_n_servicios, spf_servicios_seguridad=EXCLUDED.spf_servicios_seguridad, dmarc_politica=EXCLUDED.dmarc_politica, dmarc_pct=EXCLUDED.dmarc_pct, m365_verificado=EXCLUDED.m365_verificado, tenant_tipo=EXCLUDED.tenant_tipo, autodiscover=EXCLUDED.autodiscover, intune=EXCLUDED.intune, teams=EXCLUDED.teams, adfs=EXCLUDED.adfs, competidor_awareness=EXCLUDED.competidor_awareness, competidor_dmarc=EXCLUDED.competidor_dmarc;

INSERT INTO puntuaciones (dominio, calculado_en, escaneado_en, producto, nota, motivos, version_reglas)
VALUES
('croda.com', '2026-12-11', '2026-12-10', 'total_protection', 70, '["+70 correo directo a Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('croda.com', '2026-12-11', '2026-12-10', 'total_backup', 60, '["+40 correo en Microsoft 365","+20 autodiscover en Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('croda.com', '2026-12-11', '2026-12-10', 'dmarc_manager', 20, '["+20 SPF con 8 servicios autorizados"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('croda.com', '2026-12-11', '2026-12-10', 'security_awareness', 70, '["+40 sin pasarela de seguridad delante del correo","+30 correo en la nube (M365 o Google)"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('croda.com', '2026-12-11', '2026-12-10', 'permission_manager', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('croda.com', '2026-12-11', '2026-12-10', 'vm_backup', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('dialenga.com', '2026-12-11', '2026-12-10', 'total_protection', 0, '["requisito no cumplido: el correo no está en Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('dialenga.com', '2026-12-11', '2026-12-10', 'total_backup', 0, '["requisito no cumplido: sin tenant de Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('dialenga.com', '2026-12-11', '2026-12-10', 'dmarc_manager', 20, '["+20 SPF no estricto (~all o ?all)"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('dialenga.com', '2026-12-11', '2026-12-10', 'security_awareness', 70, '["+40 sin pasarela de seguridad delante del correo","+30 correo en la nube (M365 o Google)"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('dialenga.com', '2026-12-11', '2026-12-10', 'permission_manager', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('dialenga.com', '2026-12-11', '2026-12-10', 'vm_backup', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('nokselspain.com', '2026-12-11', '2026-12-10', 'total_protection', 0, '["requisito no cumplido: el correo no está en Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('nokselspain.com', '2026-12-11', '2026-12-10', 'total_backup', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('nokselspain.com', '2026-12-11', '2026-12-10', 'dmarc_manager', 10, '["+10 DMARC en quarantine al 100 %"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('nokselspain.com', '2026-12-11', '2026-12-10', 'security_awareness', 40, '["+40 sin pasarela de seguridad delante del correo"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('nokselspain.com', '2026-12-11', '2026-12-10', 'permission_manager', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('nokselspain.com', '2026-12-11', '2026-12-10', 'vm_backup', 30, '["+30 correo en servidor propio"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('himoinsa.com', '2026-12-11', '2026-12-10', 'total_protection', 0, '["requisito no cumplido: el correo no está en Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('himoinsa.com', '2026-12-11', '2026-12-10', 'total_backup', 40, '["+20 usa Intune","+20 autodiscover en Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('himoinsa.com', '2026-12-11', '2026-12-10', 'dmarc_manager', 10, '["+10 DMARC en quarantine al 100 %"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('himoinsa.com', '2026-12-11', '2026-12-10', 'security_awareness', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('himoinsa.com', '2026-12-11', '2026-12-10', 'permission_manager', 30, '["+30 tenant federado"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('himoinsa.com', '2026-12-11', '2026-12-10', 'vm_backup', 40, '["+40 tiene ADFS (servidores propios)"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('rvgrup.com', '2026-12-11', '2026-12-10', 'total_protection', 0, '["requisito no cumplido: el correo no está en Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('rvgrup.com', '2026-12-11', '2026-12-10', 'total_backup', 0, '["requisito no cumplido: sin tenant de Microsoft 365"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('rvgrup.com', '2026-12-11', '2026-12-10', 'dmarc_manager', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('rvgrup.com', '2026-12-11', '2026-12-10', 'security_awareness', 40, '["+40 sin pasarela de seguridad delante del correo"]'::jsonb, 'acordadas-ciber-2026-12-11'),
('rvgrup.com', '2026-12-11', '2026-12-10', 'permission_manager', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11'),
('rvgrup.com', '2026-12-11', '2026-12-10', 'vm_backup', 0, '[]'::jsonb, 'acordadas-ciber-2026-12-11')
ON CONFLICT (dominio, calculado_en, producto) DO UPDATE SET escaneado_en=EXCLUDED.escaneado_en, nota=EXCLUDED.nota, motivos=EXCLUDED.motivos, version_reglas=EXCLUDED.version_reglas;

INSERT INTO recomendaciones (dominio, calculado_en, escaneado_en, estado, nba, siguientes_productos, plan_recomendado, prob_venta, lead_score, segmento, version_modelo)
VALUES
('croda.com', '2026-12-11', '2026-12-10', 'llamar', 'total_protection', '["security_awareness","total_backup"]'::jsonb, 'plan_4_compliance_awareness', 0.06, 92, 'alta', 'ejemplo_no_real'),
('dialenga.com', '2026-12-11', '2026-12-10', 'llamar', 'security_awareness', '[]'::jsonb, NULL, 0.04, 71, 'media', 'ejemplo_no_real'),
('nokselspain.com', '2026-12-11', '2026-12-10', 'nutrir', NULL, '[]'::jsonb, NULL, 0.01, 18, 'baja', 'ejemplo_no_real'),
('himoinsa.com', '2026-12-11', '2026-12-10', 'excluir_grupo', NULL, '[]'::jsonb, NULL, NULL, NULL, NULL, NULL),
('rvgrup.com', '2026-12-11', '2026-12-10', 'sin_datos', NULL, '[]'::jsonb, NULL, NULL, NULL, NULL, NULL)
ON CONFLICT (dominio, calculado_en) DO UPDATE SET escaneado_en=EXCLUDED.escaneado_en, estado=EXCLUDED.estado, nba=EXCLUDED.nba, siguientes_productos=EXCLUDED.siguientes_productos, plan_recomendado=EXCLUDED.plan_recomendado, prob_venta=EXCLUDED.prob_venta, lead_score=EXCLUDED.lead_score, segmento=EXCLUDED.segmento, version_modelo=EXCLUDED.version_modelo;

INSERT INTO avisos (id, dominio, fecha, tipo, detalle, nota_antes, nota_despues)
VALUES
(1, 'dialenga.com', '2026-12-17', 'sube_nota', 'EJEMPLO ILUSTRATIVO: la nota de DMARC Manager sube de 50 a 70 (SPF con 4 servicios o más)', 50, 70),
(2, 'nokselspain.com', '2026-12-17', 'paso_a_m365', 'EJEMPLO ILUSTRATIVO: el correo pasa a Microsoft 365; Total Protection sube de 0 a 70', 0, 70)
ON CONFLICT (id) DO UPDATE SET fecha=EXCLUDED.fecha, tipo=EXCLUDED.tipo, detalle=EXCLUDED.detalle, nota_antes=EXCLUDED.nota_antes, nota_despues=EXCLUDED.nota_despues;

INSERT INTO resultados_llamadas (id, dominio, fecha, producto_ofrecido, resultado, comercial, notas)
VALUES
(1, 'croda.com', '2026-12-15', 'total_protection', 'volver_a_llamar', 'comercial_1', 'EJEMPLO ILUSTRATIVO: pide propuesta para enero'),
(2, 'dialenga.com', '2026-12-15', 'security_awareness', 'sin_respuesta', 'comercial_2', NULL)
ON CONFLICT (id) DO UPDATE SET fecha=EXCLUDED.fecha, producto_ofrecido=EXCLUDED.producto_ofrecido, resultado=EXCLUDED.resultado, comercial=EXCLUDED.comercial, notas=EXCLUDED.notas;

