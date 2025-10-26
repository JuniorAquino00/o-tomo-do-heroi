# Guia de Implantação - O Tomo do Heroi

Este guia fornece instruções para implantar o site "O Tomo do Heroi" em várias plataformas de hospedagem pública.

## 📋 Pré-requisitos

- Docker instalado (para a maioria das plataformas)
- Conta em uma plataforma de hospedagem (Heroku, Railway, Render, Vercel, etc.)
- Git configurado

## 🚀 Opções de Implantação

### 1. **Railway.app** (Recomendado - Fácil e Rápido)

#### Passo 1: Preparar o repositório
```bash
git add .
git commit -m "Prepare for Railway deployment"
git push
```

#### Passo 2: Conectar ao Railway
1. Acesse [railway.app](https://railway.app)
2. Clique em "New Project"
3. Selecione "Deploy from GitHub"
4. Autorize e selecione o repositório
5. Railway detectará automaticamente o Dockerfile

#### Passo 3: Configurar variáveis de ambiente
No painel do Railway:
1. Vá para "Variables"
2. Adicione as seguintes variáveis:
   - `NODE_ENV`: production
   - `JWT_SECRET`: seu-secret-key
   - `PORT`: 3000

#### Passo 4: Deploy
Railway fará o deploy automaticamente. Seu site estará disponível em um URL público.

---

### 2. **Render.com**

#### Passo 1: Conectar repositório
1. Acesse [render.com](https://render.com)
2. Clique em "New +"
3. Selecione "Web Service"
4. Conecte seu repositório GitHub

#### Passo 2: Configurar
- **Build Command**: `docker build -t o-tomo-do-heroi .`
- **Start Command**: `node dist/index.js`
- **Port**: 3000

#### Passo 3: Adicionar variáveis de ambiente
```
NODE_ENV=production
JWT_SECRET=seu-secret-key
PORT=3000
```

---

### 3. **Heroku** (Descontinuado, mas ainda funciona com alternativas)

Use Railway ou Render como alternativa moderna.

---

### 4. **Docker Hub + VPS**

#### Passo 1: Build e push da imagem
```bash
docker build -t seu-usuario/o-tomo-do-heroi:latest .
docker push seu-usuario/o-tomo-do-heroi:latest
```

#### Passo 2: No seu VPS
```bash
docker run -d \
  -p 80:3000 \
  -e NODE_ENV=production \
  -e JWT_SECRET=seu-secret-key \
  --name o-tomo-do-heroi \
  seu-usuario/o-tomo-do-heroi:latest
```

---

### 5. **AWS EC2 + Docker**

#### Passo 1: Conectar via SSH
```bash
ssh -i seu-chave.pem ec2-user@seu-ip-publico
```

#### Passo 2: Instalar Docker
```bash
sudo yum update -y
sudo yum install docker -y
sudo systemctl start docker
```

#### Passo 3: Clonar e fazer deploy
```bash
git clone seu-repositorio
cd o-tomo-do-heroi
docker build -t o-tomo-do-heroi .
docker run -d -p 80:3000 --name app o-tomo-do-heroi
```

---

## 🔧 Configuração de Produção

### Variáveis de Ambiente Necessárias

```env
NODE_ENV=production
VITE_APP_ID=proj_tomo_heroi
VITE_APP_TITLE="O Tomo do Heroi"
JWT_SECRET=seu-secret-key-seguro
PORT=3000
```

### Banco de Dados

Se precisar de um banco de dados MySQL:

**Railway:**
1. Clique em "New +" → "MySQL"
2. Copie a connection string
3. Adicione como variável `DATABASE_URL`

**Render:**
1. Crie um serviço PostgreSQL
2. Copie a connection string
3. Configure em variáveis de ambiente

---

## 📊 Monitoramento

### Health Check
O aplicativo inclui um health check automático:
```
GET /
```

Resposta esperada: `HTTP 200`

### Logs
Acesse os logs através do painel da plataforma escolhida.

---

## 🔐 Segurança

1. **Nunca** commit `.env` com secrets reais
2. Use variáveis de ambiente para dados sensíveis
3. Mude `JWT_SECRET` em produção
4. Use HTTPS (as plataformas fornecem automaticamente)

---

## 🆘 Troubleshooting

### Erro: "Port already in use"
Altere a variável `PORT` para uma porta disponível.

### Erro: "Cannot find module"
Execute `pnpm install` antes de fazer build.

### Aplicação não inicia
Verifique os logs da plataforma para mais detalhes.

---

## 📞 Suporte

Para dúvidas sobre implantação, consulte a documentação da plataforma escolhida:
- [Railway Docs](https://docs.railway.app)
- [Render Docs](https://render.com/docs)
- [AWS Docs](https://docs.aws.amazon.com)

---

**Última atualização:** 26 de Outubro de 2025
