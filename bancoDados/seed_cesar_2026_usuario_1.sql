-- Dados fictícios do perfil César, usuário existente 1. Referência: 02/12/2026.
-- Salário mensal: R$ 1.621,00. Janeiro a novembro: dias variados.
-- Dezembro: somente dias 1 a 3. Fixas e parcelas: sempre dia 1.
-- Dia 3/12 é futuro na referência e permanece pendente. Uma apostila de novembro também está pendente para testar atraso.
-- Não altera nome, email, senha ou dados existentes. Reexecução não duplica esta carga.
-- Executar inteiro na base Nexus Finance, interrompendo ao primeiro erro e fazendo ROLLBACK.
-- Não há anexos falsos nem envio de notificações externas.
SET NAMES utf8mb4;
START TRANSACTION;
SELECT id_usuario FROM usuarios WHERE id_usuario = 1 FOR UPDATE;

INSERT INTO contas (id_usuario,id_tipo_conta,nome,saldo_inicial,ativa)
SELECT 1,id_tipo_conta,'Conta de testes — César 2026',0,TRUE FROM tipos_conta WHERE nome='Conta Corrente'
AND NOT EXISTS (SELECT 1 FROM contas WHERE id_usuario=1 AND nome='Conta de testes — César 2026') LIMIT 1;
SET @conta_cesar = (SELECT id_conta FROM contas WHERE id_usuario=1 AND nome='Conta de testes — César 2026' ORDER BY id_conta LIMIT 1);

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Salário',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Receita'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Salário' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Moradia',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Moradia' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Serviços',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Serviços' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Assinaturas',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Assinaturas' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Educação',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Educação' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Alimentação',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Alimentação' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Transporte',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Transporte' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Roupas',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Roupas' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Lazer',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Lazer' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Saúde',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Saúde' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

INSERT INTO categorias (id_usuario,id_tipo_transacao,nome,padrao,ativa)
SELECT 1,id_tipo_transacao,'Presentes',FALSE,TRUE FROM tipos_transacao tt WHERE nome='Despesa'
AND NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nome='Presentes' AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1));

DROP TEMPORARY TABLE IF EXISTS seed_cesar_2026;
CREATE TEMPORARY TABLE seed_cesar_2026 (chave VARCHAR(100) PRIMARY KEY,tipo VARCHAR(30),categoria VARCHAR(100),descricao VARCHAR(255),valor DECIMAL(12,2),data DATE,parcela INT,total INT,natureza VARCHAR(20),situacao VARCHAR(20));
INSERT INTO seed_cesar_2026 VALUES
('CESAR2026_V1:1:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-01-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:1:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-01-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:1:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-01-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:1:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-01-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:1:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-01-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:1:celular','Despesa','Serviços','Plano de celular',30.00,'2026-01-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:1:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-01-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:1:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-01-01',1,10,'parcela','Confirmada'),
('CESAR2026_V1:1:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',139.75,'2026-01-12',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:lanche1','Despesa','Alimentação','Lanche na faculdade',24.93,'2026-01-12',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:lanche2','Despesa','Alimentação','Almoço perto do trabalho',27.14,'2026-01-12',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:transporte','Despesa','Transporte','Recarga do cartão de transporte',98.77,'2026-01-08',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',19.88,'2026-01-20',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:roupa','Despesa','Roupas','Roupa para o dia a dia',87.56,'2026-01-06',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:cinema','Despesa','Lazer','Cinema com amigos',47.78,'2026-01-26',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:passeio','Despesa','Lazer','Passeio e alimentação com amigos',80.69,'2026-01-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:livros','Despesa','Educação','Livros e apostilas da faculdade',32.21,'2026-01-24',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:xerox','Despesa','Educação','Impressões e material de estudo',20.84,'2026-01-30',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:1:farmacia','Despesa','Saúde','Farmácia e itens de higiene',34.46,'2026-01-14',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-02-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:2:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-02-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:2:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-02-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:2:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-02-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:2:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-02-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:2:celular','Despesa','Serviços','Plano de celular',30.00,'2026-02-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:2:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-02-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:2:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-02-01',2,10,'parcela','Confirmada'),
('CESAR2026_V1:2:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',144.90,'2026-02-04',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:lanche1','Despesa','Alimentação','Lanche na faculdade',25.94,'2026-02-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:lanche2','Despesa','Alimentação','Almoço perto do trabalho',36.56,'2026-02-04',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:transporte','Despesa','Transporte','Recarga do cartão de transporte',72.81,'2026-02-11',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',26.60,'2026-02-14',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:roupa','Despesa','Roupas','Roupa para o dia a dia',91.38,'2026-02-16',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:cinema','Despesa','Lazer','Cinema com amigos',45.70,'2026-02-16',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:passeio','Despesa','Lazer','Passeio e alimentação com amigos',51.55,'2026-02-03',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:livros','Despesa','Educação','Livros e apostilas da faculdade',31.43,'2026-02-14',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:xerox','Despesa','Educação','Impressões e material de estudo',12.34,'2026-02-11',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:2:farmacia','Despesa','Saúde','Farmácia e itens de higiene',23.39,'2026-02-18',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-03-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:3:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-03-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:3:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-03-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:3:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-03-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:3:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-03-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:3:celular','Despesa','Serviços','Plano de celular',30.00,'2026-03-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:3:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-03-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:3:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-03-01',3,10,'parcela','Confirmada'),
('CESAR2026_V1:3:tenis','Despesa','Roupas','Tênis para trabalho e faculdade',60.00,'2026-03-01',1,3,'parcela','Confirmada'),
('CESAR2026_V1:3:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',114.34,'2026-03-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:lanche1','Despesa','Alimentação','Lanche na faculdade',26.33,'2026-03-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:lanche2','Despesa','Alimentação','Almoço perto do trabalho',24.05,'2026-03-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:transporte','Despesa','Transporte','Recarga do cartão de transporte',86.99,'2026-03-16',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',15.74,'2026-03-14',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:roupa','Despesa','Roupas','Roupa para o dia a dia',75.16,'2026-03-26',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:cinema','Despesa','Lazer','Cinema com amigos',35.11,'2026-03-24',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:passeio','Despesa','Lazer','Passeio e alimentação com amigos',64.38,'2026-03-26',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:livros','Despesa','Educação','Livros e apostilas da faculdade',54.52,'2026-03-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:xerox','Despesa','Educação','Impressões e material de estudo',21.79,'2026-03-20',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:3:farmacia','Despesa','Saúde','Farmácia e itens de higiene',19.45,'2026-03-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-04-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:4:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-04-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:4:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-04-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:4:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-04-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:4:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-04-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:4:celular','Despesa','Serviços','Plano de celular',30.00,'2026-04-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:4:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-04-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:4:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-04-01',4,10,'parcela','Confirmada'),
('CESAR2026_V1:4:tenis','Despesa','Roupas','Tênis para trabalho e faculdade',60.00,'2026-04-01',2,3,'parcela','Confirmada'),
('CESAR2026_V1:4:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',128.08,'2026-04-17',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:lanche1','Despesa','Alimentação','Lanche na faculdade',25.06,'2026-04-30',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:lanche2','Despesa','Alimentação','Almoço perto do trabalho',32.11,'2026-04-29',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:transporte','Despesa','Transporte','Recarga do cartão de transporte',68.34,'2026-04-03',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',24.72,'2026-04-13',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:roupa','Despesa','Roupas','Roupa para o dia a dia',88.01,'2026-04-25',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:cinema','Despesa','Lazer','Cinema com amigos',42.21,'2026-04-17',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:passeio','Despesa','Lazer','Passeio e alimentação com amigos',55.75,'2026-04-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:livros','Despesa','Educação','Livros e apostilas da faculdade',31.48,'2026-04-08',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:xerox','Despesa','Educação','Impressões e material de estudo',10.81,'2026-04-04',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:4:farmacia','Despesa','Saúde','Farmácia e itens de higiene',24.72,'2026-04-26',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-05-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:5:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-05-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:5:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-05-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:5:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-05-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:5:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-05-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:5:celular','Despesa','Serviços','Plano de celular',30.00,'2026-05-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:5:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-05-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:5:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-05-01',5,10,'parcela','Confirmada'),
('CESAR2026_V1:5:tenis','Despesa','Roupas','Tênis para trabalho e faculdade',60.00,'2026-05-01',3,3,'parcela','Confirmada'),
('CESAR2026_V1:5:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',121.12,'2026-05-06',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:lanche1','Despesa','Alimentação','Lanche na faculdade',23.79,'2026-05-08',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:lanche2','Despesa','Alimentação','Almoço perto do trabalho',31.76,'2026-05-30',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:transporte','Despesa','Transporte','Recarga do cartão de transporte',85.61,'2026-05-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',20.67,'2026-05-08',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:roupa','Despesa','Roupas','Roupa para o dia a dia',95.75,'2026-05-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:cinema','Despesa','Lazer','Cinema com amigos',41.74,'2026-05-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:passeio','Despesa','Lazer','Passeio e alimentação com amigos',59.01,'2026-05-14',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:livros','Despesa','Educação','Livros e apostilas da faculdade',53.65,'2026-05-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:xerox','Despesa','Educação','Impressões e material de estudo',14.67,'2026-05-16',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:farmacia','Despesa','Saúde','Farmácia e itens de higiene',24.10,'2026-05-18',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:5:presente','Despesa','Presentes','Presente de Dia das Mães',90.00,'2026-05-29',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-06-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:6:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-06-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:6:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-06-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:6:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-06-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:6:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-06-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:6:celular','Despesa','Serviços','Plano de celular',30.00,'2026-06-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:6:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-06-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:6:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-06-01',6,10,'parcela','Confirmada'),
('CESAR2026_V1:6:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',97.85,'2026-06-04',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:lanche1','Despesa','Alimentação','Lanche na faculdade',29.33,'2026-06-17',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:lanche2','Despesa','Alimentação','Almoço perto do trabalho',38.22,'2026-06-25',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:transporte','Despesa','Transporte','Recarga do cartão de transporte',74.99,'2026-06-19',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',26.64,'2026-06-16',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:roupa','Despesa','Roupas','Roupa para o dia a dia',58.84,'2026-06-16',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:cinema','Despesa','Lazer','Cinema com amigos',49.28,'2026-06-13',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:passeio','Despesa','Lazer','Passeio e alimentação com amigos',63.47,'2026-06-13',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:livros','Despesa','Educação','Livros e apostilas da faculdade',43.22,'2026-06-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:xerox','Despesa','Educação','Impressões e material de estudo',21.62,'2026-06-26',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:6:farmacia','Despesa','Saúde','Farmácia e itens de higiene',22.31,'2026-06-30',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-07-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:7:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-07-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:7:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-07-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:7:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-07-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:7:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-07-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:7:celular','Despesa','Serviços','Plano de celular',30.00,'2026-07-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:7:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-07-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:7:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-07-01',7,10,'parcela','Confirmada'),
('CESAR2026_V1:7:mesa','Despesa','Educação','Mesa e cadeira para estudar',90.00,'2026-07-01',1,6,'parcela','Confirmada'),
('CESAR2026_V1:7:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',95.19,'2026-07-25',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:lanche1','Despesa','Alimentação','Lanche na faculdade',24.12,'2026-07-27',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:lanche2','Despesa','Alimentação','Almoço perto do trabalho',30.62,'2026-07-07',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:transporte','Despesa','Transporte','Recarga do cartão de transporte',90.34,'2026-07-23',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',17.85,'2026-07-27',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:roupa','Despesa','Roupas','Roupa para o dia a dia',74.10,'2026-07-11',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:cinema','Despesa','Lazer','Cinema com amigos',51.10,'2026-07-15',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:passeio','Despesa','Lazer','Passeio e alimentação com amigos',60.49,'2026-07-17',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:livros','Despesa','Educação','Livros e apostilas da faculdade',44.04,'2026-07-15',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:xerox','Despesa','Educação','Impressões e material de estudo',20.35,'2026-07-13',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:farmacia','Despesa','Saúde','Farmácia e itens de higiene',37.16,'2026-07-17',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:7:ferias','Despesa','Lazer','Passeio de férias com amigos',180.00,'2026-07-18',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-08-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:8:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-08-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:8:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-08-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:8:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-08-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:8:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-08-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:8:celular','Despesa','Serviços','Plano de celular',30.00,'2026-08-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:8:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-08-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:8:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-08-01',8,10,'parcela','Confirmada'),
('CESAR2026_V1:8:mesa','Despesa','Educação','Mesa e cadeira para estudar',90.00,'2026-08-01',2,6,'parcela','Confirmada'),
('CESAR2026_V1:8:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',114.43,'2026-08-12',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:lanche1','Despesa','Alimentação','Lanche na faculdade',23.20,'2026-08-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:lanche2','Despesa','Alimentação','Almoço perto do trabalho',29.78,'2026-08-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:transporte','Despesa','Transporte','Recarga do cartão de transporte',79.54,'2026-08-20',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',16.70,'2026-08-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:roupa','Despesa','Roupas','Roupa para o dia a dia',88.86,'2026-08-14',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:cinema','Despesa','Lazer','Cinema com amigos',32.04,'2026-08-12',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:passeio','Despesa','Lazer','Passeio e alimentação com amigos',73.13,'2026-08-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:livros','Despesa','Educação','Livros e apostilas da faculdade',26.02,'2026-08-26',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:xerox','Despesa','Educação','Impressões e material de estudo',15.14,'2026-08-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:8:farmacia','Despesa','Saúde','Farmácia e itens de higiene',28.26,'2026-08-08',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-09-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:9:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-09-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:9:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-09-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:9:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-09-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:9:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-09-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:9:celular','Despesa','Serviços','Plano de celular',30.00,'2026-09-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:9:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-09-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:9:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-09-01',9,10,'parcela','Confirmada'),
('CESAR2026_V1:9:mesa','Despesa','Educação','Mesa e cadeira para estudar',90.00,'2026-09-01',3,6,'parcela','Confirmada'),
('CESAR2026_V1:9:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',100.42,'2026-09-25',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:lanche1','Despesa','Alimentação','Lanche na faculdade',26.06,'2026-09-12',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:lanche2','Despesa','Alimentação','Almoço perto do trabalho',35.24,'2026-09-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:transporte','Despesa','Transporte','Recarga do cartão de transporte',98.19,'2026-09-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',20.14,'2026-09-09',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:roupa','Despesa','Roupas','Roupa para o dia a dia',72.09,'2026-09-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:cinema','Despesa','Lazer','Cinema com amigos',52.51,'2026-09-24',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:passeio','Despesa','Lazer','Passeio e alimentação com amigos',67.90,'2026-09-06',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:livros','Despesa','Educação','Livros e apostilas da faculdade',54.57,'2026-09-04',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:xerox','Despesa','Educação','Impressões e material de estudo',12.25,'2026-09-28',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:farmacia','Despesa','Saúde','Farmácia e itens de higiene',31.11,'2026-09-09',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:9:oculos','Despesa','Saúde','Consulta e troca das lentes dos óculos',280.00,'2026-09-18',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-10-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:10:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-10-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:10:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-10-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:10:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-10-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:10:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-10-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:10:celular','Despesa','Serviços','Plano de celular',30.00,'2026-10-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:10:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-10-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:10:notebook','Despesa','Educação','Notebook para a faculdade',120.00,'2026-10-01',10,10,'parcela','Confirmada'),
('CESAR2026_V1:10:mesa','Despesa','Educação','Mesa e cadeira para estudar',90.00,'2026-10-01',4,6,'parcela','Confirmada'),
('CESAR2026_V1:10:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',123.14,'2026-10-05',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:lanche1','Despesa','Alimentação','Lanche na faculdade',29.53,'2026-10-27',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:lanche2','Despesa','Alimentação','Almoço perto do trabalho',39.92,'2026-10-19',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:transporte','Despesa','Transporte','Recarga do cartão de transporte',78.67,'2026-10-11',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',18.92,'2026-10-05',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:roupa','Despesa','Roupas','Roupa para o dia a dia',62.77,'2026-10-09',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:cinema','Despesa','Lazer','Cinema com amigos',50.20,'2026-10-11',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:passeio','Despesa','Lazer','Passeio e alimentação com amigos',76.80,'2026-10-31',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:livros','Despesa','Educação','Livros e apostilas da faculdade',36.80,'2026-10-29',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:xerox','Despesa','Educação','Impressões e material de estudo',11.36,'2026-10-11',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:10:farmacia','Despesa','Saúde','Farmácia e itens de higiene',33.23,'2026-10-07',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-11-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:11:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-11-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:11:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-11-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:11:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-11-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:11:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-11-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:11:celular','Despesa','Serviços','Plano de celular',30.00,'2026-11-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:11:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-11-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:11:mesa','Despesa','Educação','Mesa e cadeira para estudar',90.00,'2026-11-01',5,6,'parcela','Confirmada'),
('CESAR2026_V1:11:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',146.39,'2026-11-11',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:lanche1','Despesa','Alimentação','Lanche na faculdade',24.88,'2026-11-15',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:lanche2','Despesa','Alimentação','Almoço perto do trabalho',34.95,'2026-11-03',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:transporte','Despesa','Transporte','Recarga do cartão de transporte',75.21,'2026-11-21',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',22.23,'2026-11-27',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:roupa','Despesa','Roupas','Roupa para o dia a dia',64.84,'2026-11-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:cinema','Despesa','Lazer','Cinema com amigos',54.99,'2026-11-20',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:passeio','Despesa','Lazer','Passeio e alimentação com amigos',48.92,'2026-11-03',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:livros','Despesa','Educação','Livros e apostilas da faculdade',44.79,'2026-11-09',NULL,NULL,'variavel','Pendente'),
('CESAR2026_V1:11:xerox','Despesa','Educação','Impressões e material de estudo',14.70,'2026-11-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:farmacia','Despesa','Saúde','Farmácia e itens de higiene',35.69,'2026-11-30',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:11:jaqueta','Despesa','Roupas','Jaqueta em promoção',149.90,'2026-11-22',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:salario','Receita','Salário','Salário de jovem aprendiz — auxiliar administrativo',1621.00,'2026-12-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:12:casa','Despesa','Moradia','Ajuda mensal à mãe — despesas da casa',250.00,'2026-12-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:12:energia','Despesa','Serviços','Minha parte na conta de energia',80.00,'2026-12-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:12:agua','Despesa','Serviços','Minha parte na conta de água',35.00,'2026-12-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:12:internet','Despesa','Serviços','Minha parte na internet de casa',50.00,'2026-12-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:12:celular','Despesa','Serviços','Plano de celular',30.00,'2026-12-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:12:streaming','Despesa','Assinaturas','Assinatura de música e filmes',19.90,'2026-12-01',NULL,NULL,'fixa','Confirmada'),
('CESAR2026_V1:12:mesa','Despesa','Educação','Mesa e cadeira para estudar',90.00,'2026-12-01',6,6,'parcela','Confirmada'),
('CESAR2026_V1:12:mercado','Despesa','Alimentação','Compras de mercado compartilhadas com a mãe',135.99,'2026-12-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:lanche1','Despesa','Alimentação','Lanche na faculdade',19.86,'2026-12-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:lanche2','Despesa','Alimentação','Almoço perto do trabalho',26.75,'2026-12-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:transporte','Despesa','Transporte','Recarga do cartão de transporte',92.05,'2026-12-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:app','Despesa','Transporte','Transporte por aplicativo na volta da aula',22.67,'2026-12-03',NULL,NULL,'variavel','Pendente'),
('CESAR2026_V1:12:roupa','Despesa','Roupas','Roupa para o dia a dia',72.27,'2026-12-01',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:cinema','Despesa','Lazer','Cinema com amigos',49.93,'2026-12-02',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:passeio','Despesa','Lazer','Passeio e alimentação com amigos',84.68,'2026-12-01',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:livros','Despesa','Educação','Livros e apostilas da faculdade',53.85,'2026-12-03',NULL,NULL,'variavel','Pendente'),
('CESAR2026_V1:12:xerox','Despesa','Educação','Impressões e material de estudo',11.07,'2026-12-03',NULL,NULL,'variavel','Pendente'),
('CESAR2026_V1:12:farmacia','Despesa','Saúde','Farmácia e itens de higiene',27.89,'2026-12-01',NULL,NULL,'variavel','Confirmada'),
('CESAR2026_V1:12:natal','Despesa','Presentes','Compra antecipada do presente da mãe',85.00,'2026-12-03',NULL,NULL,'variavel','Pendente');

INSERT INTO transacoes (id_usuario,id_conta,id_categoria,id_tipo_transacao,id_status_transacao,descricao,valor,data_transacao,parcela_atual,total_parcelas,observacao)
SELECT 1,@conta_cesar,
 (SELECT c.id_categoria FROM categorias c WHERE c.nome=s.categoria AND c.id_tipo_transacao=tt.id_tipo_transacao AND c.ativa=TRUE AND (c.id_usuario IS NULL OR c.id_usuario=1) ORDER BY c.padrao DESC,c.id_categoria LIMIT 1),
 tt.id_tipo_transacao,st.id_status_transacao,s.descricao,s.valor,s.data,s.parcela,s.total,s.chave
FROM seed_cesar_2026 s JOIN tipos_transacao tt ON tt.nome=s.tipo JOIN status_transacao st ON st.nome=s.situacao
WHERE NOT EXISTS (SELECT 1 FROM transacoes t WHERE t.id_usuario=1 AND t.observacao=s.chave)
ORDER BY s.data,s.chave;

-- O cursor já está em dezembro: acessar o app não recria os onze meses seguintes à origem.
INSERT INTO recorrencias (id_usuario,id_transacao_origem,frequencia,data_inicio,ultima_geracao,ativa)
SELECT 1,t.id_transacao,'mensal','2026-01-01','2026-12-01',TRUE
FROM seed_cesar_2026 s JOIN transacoes t ON t.id_usuario=1 AND t.observacao=s.chave
WHERE s.natureza='fixa' AND s.data='2026-01-01'
AND NOT EXISTS (SELECT 1 FROM recorrencias r WHERE r.id_usuario=1 AND r.id_transacao_origem=t.id_transacao);

INSERT INTO metas (id_usuario,nome,descricao,valor_objetivo,data_inicio,data_prazo,status)
SELECT 1,'Sair da casa dos pais','CESAR2026_V1:meta:0',5000.00,'2026-01-01','2027-12-01','em_andamento'
WHERE NOT EXISTS (SELECT 1 FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:0');
SET @meta_cesar = (SELECT id_meta FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:0' LIMIT 1);

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-01-07','CESAR2026_V1:aporte:0:1'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:1');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-02-04','CESAR2026_V1:aporte:0:2'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:2');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-03-03','CESAR2026_V1:aporte:0:3'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:3');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-04-09','CESAR2026_V1:aporte:0:4'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:4');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-05-21','CESAR2026_V1:aporte:0:5'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:5');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-06-08','CESAR2026_V1:aporte:0:6'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:6');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-07-03','CESAR2026_V1:aporte:0:7'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:7');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-08-23','CESAR2026_V1:aporte:0:8'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:8');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-09-11','CESAR2026_V1:aporte:0:9'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:9');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',150.00,'2026-10-07','CESAR2026_V1:aporte:0:10'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:0:10');

INSERT INTO metas (id_usuario,nome,descricao,valor_objetivo,data_inicio,data_prazo,status)
SELECT 1,'Reserva de emergência','CESAR2026_V1:meta:1',1500.00,'2026-01-01','2027-06-01','em_andamento'
WHERE NOT EXISTS (SELECT 1 FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:1');
SET @meta_cesar = (SELECT id_meta FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:1' LIMIT 1);

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-01-20','CESAR2026_V1:aporte:1:1'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:1');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-02-11','CESAR2026_V1:aporte:1:2'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:2');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-03-11','CESAR2026_V1:aporte:1:3'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:3');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-04-14','CESAR2026_V1:aporte:1:4'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:4');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-05-22','CESAR2026_V1:aporte:1:5'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:5');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-06-22','CESAR2026_V1:aporte:1:6'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:6');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-07-04','CESAR2026_V1:aporte:1:7'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:7');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-08-27','CESAR2026_V1:aporte:1:8'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:8');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-09-23','CESAR2026_V1:aporte:1:9'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:9');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',60.00,'2026-10-03','CESAR2026_V1:aporte:1:10'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:1:10');

INSERT INTO metas (id_usuario,nome,descricao,valor_objetivo,data_inicio,data_prazo,status)
SELECT 1,'Utensílios para a nova casa','CESAR2026_V1:meta:2',800.00,'2026-01-01','2027-04-01','em_andamento'
WHERE NOT EXISTS (SELECT 1 FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:2');
SET @meta_cesar = (SELECT id_meta FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:2' LIMIT 1);

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-01-11','CESAR2026_V1:aporte:2:1'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:1');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-02-11','CESAR2026_V1:aporte:2:2'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:2');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-03-14','CESAR2026_V1:aporte:2:3'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:3');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-04-23','CESAR2026_V1:aporte:2:4'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:4');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-05-14','CESAR2026_V1:aporte:2:5'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:5');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-06-12','CESAR2026_V1:aporte:2:6'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:6');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-07-16','CESAR2026_V1:aporte:2:7'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:7');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-08-03','CESAR2026_V1:aporte:2:8'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:8');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-09-19','CESAR2026_V1:aporte:2:9'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:9');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',50.00,'2026-10-05','CESAR2026_V1:aporte:2:10'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:2:10');

INSERT INTO metas (id_usuario,nome,descricao,valor_objetivo,data_inicio,data_prazo,status)
SELECT 1,'Kit de estudos da faculdade','CESAR2026_V1:meta:3',400.00,'2026-01-01','2026-11-30','concluida'
WHERE NOT EXISTS (SELECT 1 FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:3');
SET @meta_cesar = (SELECT id_meta FROM metas WHERE id_usuario=1 AND descricao='CESAR2026_V1:meta:3' LIMIT 1);

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-01-09','CESAR2026_V1:aporte:3:1'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:1');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-02-13','CESAR2026_V1:aporte:3:2'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:2');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-03-12','CESAR2026_V1:aporte:3:3'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:3');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-04-05','CESAR2026_V1:aporte:3:4'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:4');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-05-14','CESAR2026_V1:aporte:3:5'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:5');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-06-15','CESAR2026_V1:aporte:3:6'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:6');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-07-24','CESAR2026_V1:aporte:3:7'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:7');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-08-03','CESAR2026_V1:aporte:3:8'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:8');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-09-21','CESAR2026_V1:aporte:3:9'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:9');

INSERT INTO movimentacoes_metas (id_meta,tipo,valor,data_movimentacao,descricao)
SELECT @meta_cesar,'deposito',40.00,'2026-10-11','CESAR2026_V1:aporte:3:10'
WHERE NOT EXISTS (SELECT 1 FROM movimentacoes_metas WHERE id_meta=@meta_cesar AND descricao='CESAR2026_V1:aporte:3:10');

-- Preserva preferências existentes. Preenche o limite somente se ainda não foi definido.
INSERT INTO configuracoes (id_usuario,limite_gasto_total) VALUES (1,1250.00)
ON DUPLICATE KEY UPDATE limite_gasto_total=IF(limite_gasto_total=0,1250.00,limite_gasto_total);

INSERT INTO notificacoes (id_usuario,id_tipo_notificacao,titulo,descricao,lida,criado_em)
SELECT 1,id_tipo_notificacao,'Salário recebido','Salário de jovem aprendiz de R$ 1.621,00 registrado em 1 de dezembro. [CESAR2026_V1:notificacao:0]',0,'2026-12-01 08:00:00' FROM tipos_notificacao WHERE nome='Financeira'
AND NOT EXISTS (SELECT 1 FROM notificacoes WHERE id_usuario=1 AND descricao='Salário de jovem aprendiz de R$ 1.621,00 registrado em 1 de dezembro. [CESAR2026_V1:notificacao:0]') LIMIT 1;

INSERT INTO notificacoes (id_usuario,id_tipo_notificacao,titulo,descricao,lida,criado_em)
SELECT 1,id_tipo_notificacao,'Uma meta foi concluída','O kit de estudos da faculdade atingiu o objetivo de R$ 400,00. [CESAR2026_V1:notificacao:1]',1,'2026-11-30 18:00:00' FROM tipos_notificacao WHERE nome='Financeira'
AND NOT EXISTS (SELECT 1 FROM notificacoes WHERE id_usuario=1 AND descricao='O kit de estudos da faculdade atingiu o objetivo de R$ 400,00. [CESAR2026_V1:notificacao:1]') LIMIT 1;

INSERT INTO notificacoes (id_usuario,id_tipo_notificacao,titulo,descricao,lida,criado_em)
SELECT 1,id_tipo_notificacao,'Revise os lançamentos pendentes','Há despesas agendadas para 3 de dezembro e uma apostila de novembro pendente. [CESAR2026_V1:notificacao:2]',0,'2026-12-02 08:00:00' FROM tipos_notificacao WHERE nome='Financeira'
AND NOT EXISTS (SELECT 1 FROM notificacoes WHERE id_usuario=1 AND descricao='Há despesas agendadas para 3 de dezembro e uma apostila de novembro pendente. [CESAR2026_V1:notificacao:2]') LIMIT 1;

COMMIT;
DROP TEMPORARY TABLE IF EXISTS seed_cesar_2026;
-- Conferência da carga (não inclui dados de outras cargas).
SELECT DATE_FORMAT(t.data_transacao,'%Y-%m') AS mes,COUNT(*) AS lancamentos,
 SUM(IF(tt.nome='Receita',t.valor,0)) AS receitas,SUM(IF(tt.nome='Despesa',t.valor,0)) AS despesas
FROM transacoes t JOIN tipos_transacao tt USING(id_tipo_transacao)
WHERE t.id_usuario=1 AND t.observacao LIKE 'CESAR2026_V1:%' GROUP BY mes ORDER BY mes;
