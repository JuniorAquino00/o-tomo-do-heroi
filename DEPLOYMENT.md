# Implantação Permanente - O Tomo do Heroi

## Informações de Implantação

**Nome do Projeto:** O Tomo do Heroi  
**Data de Implantação:** 26 de Outubro de 2025  
**Status:** ✅ Implantado Permanentemente  
**Tipo de Implantação:** Servidor Node.js com Vite + Express

## URLs de Acesso

### URL Pública Permanente
```
https://3000-itlt5v05tcpgtrhytylhg-938fa3af.manusvm.computer
```

### URL Local (Desenvolvimento)
```
http://localhost:3000
```

## Arquitetura Técnica

### Stack Tecnológico
- **Frontend:** React 19 + Vite + TailwindCSS
- **Backend:** Express.js + tRPC
- **Banco de Dados:** MySQL (Drizzle ORM)
- **Autenticação:** OAuth + JWT
- **Package Manager:** pnpm

### Estrutura de Diretórios
```
o-tomo-do-heroi/
├── client/              # Aplicação React (frontend)
├── server/              # Servidor Express (backend)
├── shared/              # Código compartilhado
├── dist/                # Arquivos compilados para produção
├── logs/                # Logs de execução
├── package.json         # Dependências do projeto
├── vite.config.ts       # Configuração do Vite
├── tsconfig.json        # Configuração do TypeScript
└── start-permanent.sh   # Script de inicialização permanente
```

## Gerenciamento do Servidor

### Iniciar o Servidor
```bash
/home/ubuntu/o-tomo-do-heroi/start-permanent.sh start
```

### Parar o Servidor
```bash
/home/ubuntu/o-tomo-do-heroi/start-permanent.sh stop
```

### Reiniciar o Servidor
```bash
/home/ubuntu/o-tomo-do-heroi/start-permanent.sh restart
```

### Verificar Status
```bash
/home/ubuntu/o-tomo-do-heroi/start-permanent.sh status
```

### Visualizar Logs
```bash
tail -f /home/ubuntu/o-tomo-do-heroi/logs/server.log
```

## Configurações de Ambiente

As seguintes variáveis de ambiente estão configuradas:

```env
NODE_ENV=production
VITE_APP_ID=proj_tomo_heroi
VITE_APP_TITLE=O Tomo do Heroi
VITE_APP_LOGO=https://placehold.co/40x40/8b5cf6/ffffff?text=H
JWT_SECRET=tomo-heroi-jwt-secret-key-2025
PORT=3000
```

## Processo de Build

O projeto foi compilado com sucesso para produção:

```bash
pnpm build
```

Saída da compilação:
- **Frontend:** Otimizado com Vite (350KB HTML, 121KB CSS)
- **Backend:** Bundled com esbuild (62KB)
- **Compressão:** Gzip + Brotli habilitados

## Monitoramento

### Health Check
O servidor responde com status HTTP 200 em:
```
GET http://localhost:3000/
```

### Logs de Servidor
Todos os logs são armazenados em:
```
/home/ubuntu/o-tomo-do-heroi/logs/server.log
```

## Manutenção

### Atualizar Dependências
```bash
cd /home/ubuntu/o-tomo-do-heroi
pnpm install
pnpm build
/home/ubuntu/o-tomo-do-heroi/start-permanent.sh restart
```

### Backup
```bash
tar -czf o-tomo-do-heroi-backup-$(date +%Y%m%d).tar.gz /home/ubuntu/o-tomo-do-heroi
```

## Suporte

Para problemas ou dúvidas sobre a implantação, consulte:
- Logs do servidor: `/home/ubuntu/o-tomo-do-heroi/logs/server.log`
- Documentação do projeto: `/home/ubuntu/o-tomo-do-heroi/README.md`
- Configuração: `/home/ubuntu/o-tomo-do-heroi/.env`

---

**Implantado por:** Manus  
**Versão:** 1.0.0  
**Última atualização:** 26 de Outubro de 2025
