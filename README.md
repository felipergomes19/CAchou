# 🔎 CA Achou? — Achados e Perdidos!

**Sistema de Achados e Perdidos da ETEC Professor Camargo Aranha**

O **CA Achou?** é uma aplicação desenvolvida para facilitar o registro, a divulgação e a localização de objetos perdidos ou encontrados no ambiente escolar.

O projeto utiliza uma arquitetura dividida em dois módulos, com comunicação entre um aplicativo desktop e uma API REST.

---

## 📌 Sobre o projeto

O sistema foi desenvolvido em **Java 21**, utilizando Maven em uma estrutura *multi-module*.

| Módulo | Descrição |
|:---|:---|
| 🖥️ `backend/` | API REST desenvolvida com Spring Boot 3, Spring Data JPA, Spring Security e autenticação JWT. Utiliza PostgreSQL. |
| 💻 `client/` | Aplicativo desktop desenvolvido com JavaFX, responsável pela interface e comunicação com a API. |

### 🛠️ Tecnologias utilizadas

- **Java 21** — Linguagem principal.
- **Maven** — Gerenciamento de dependências.
- **Spring Boot 3** — Estruturação do backend.
- **Spring Data JPA / Hibernate** — Persistência de dados.
- **Spring Security + JWT** — Autenticação e segurança.
- **PostgreSQL** — Banco de dados principal.
- **H2** — Banco de dados para desenvolvimento.
- **JavaFX** — Desenvolvimento da interface desktop.
- **BCrypt** — Criptografia de senhas.
- **Docker** — Conteinerização e execução do banco de dados.

---

## ✨ Funcionalidades

### 🔐 Autenticação e conta

- Cadastro de alunos com nome, sobrenome, RM, e-mail, curso, ano e turno.
- Login utilizando RM e senha.
- Autenticação por token JWT com validade de 12 horas.
- Recuperação de senha por código enviado ao e-mail.
- Alteração de senha e gerenciamento de perfil.
- Foto de perfil com opção de adicionar, alterar ou remover.

### 📦 Achados e perdidos

- Cadastro de publicações de objetos perdidos ou encontrados.
- Adição de fotografias às publicações.
- Sistema de categorias e subcategorias.
- Filtros por tipo, categoria e subcategoria.
- Pesquisa de publicações.
- Comentários nas publicações.
- Identificação de objetos devolvidos.
- Paginação do feed.

### 👤 Perfil do aluno

- Exibição de nome, sobrenome e turma.
- Informações acadêmicas, incluindo curso e turno.
- Personalização da foto de perfil.
- Estatísticas relacionadas às publicações.

### 🎨 Interface e personalização

- Temas Automático, Claro, Escuro e Preto OLED.
- Interface com identidade visual própria.
- Ícones vetoriais e cartões com sombras suaves.
- Filtros com rolagem horizontal.
- Notificações visuais (*toasts*).
- Layout organizado e intuitivo.

---

## 🚀 Como executar o projeto

### 📋 Pré-requisitos

Antes de iniciar, certifique-se de possuir:

- JDK 21 ou superior.
- Maven 3.9 ou superior.
- Docker (opcional, para executar o PostgreSQL localmente).

### 1. 🗄️ Inicializando o banco de dados

Na raiz do projeto, execute:

```bash
docker compose up -d
```

O banco PostgreSQL será iniciado com as seguintes configurações:

| Configuração | Valor |
|:---|:---|
| Banco | `achou` |
| Usuário | `achou` |
| Senha | `achou` |
| Porta | `5432` |

**Alternativa:** caso não utilize Docker ou PostgreSQL, é possível executar o backend com o perfil H2:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

### 2. ⚙️ Executando o backend

Acesse a pasta `backend/`:

```bash
cd backend
mvn spring-boot:run
```

A API estará disponível em:

```
http://localhost:8080
```

### 3. 💻 Executando o cliente

Em outro terminal, acesse a pasta `client/`:

```bash
cd client
mvn javafx:run
```

Para conectar o aplicativo a outro servidor:

```bash
mvn javafx:run -Dachou.api=http://192.168.0.10:8080
```

### 🧪 Executando os testes

Para executar os testes automatizados do backend:

```bash
cd backend
mvn test
```

---

## ⚙️ Configuração do ambiente

As configurações do backend são realizadas por meio de variáveis de ambiente.

O arquivo `.env.example` contém um modelo completo das configurações necessárias.

### 🔑 Principais variáveis

| Variável | Finalidade |
|:---|:---|
| `ACHOU_JWT_SECRET` | Chave secreta utilizada na autenticação JWT. Obrigatória em produção, com pelo menos 32 caracteres. |
| `ACHOU_DB_HOST` | Endereço do servidor PostgreSQL. |
| `ACHOU_DB_PORT` | Porta de conexão com o banco. |
| `ACHOU_DB_NAME` | Nome do banco de dados. |
| `ACHOU_DB_USER` | Usuário do banco. |
| `ACHOU_DB_PASSWORD` | Senha do banco. |
| `ACHOU_DB_SSLMODE` | Configuração SSL da conexão. |
| `ACHOU_DB_URL` | URL JDBC completa, alternativa às configurações individuais. |
| `ACHOU_MAIL_ENABLED` | Ativa ou desativa o envio de e-mails. |
| `ACHOU_MAIL_HOST` | Servidor SMTP. |
| `ACHOU_MAIL_PORT` | Porta SMTP. |
| `ACHOU_MAIL_USER` | Usuário de autenticação SMTP. |
| `ACHOU_MAIL_PASSWORD` | Senha de autenticação SMTP. |
| `ACHOU_MAIL_FROM` | Endereço de envio dos e-mails. |
| `PORT` | Porta HTTP utilizada pelo servidor. |

### 📧 Configuração de e-mail

Para habilitar a recuperação de senha por e-mail, é necessário configurar um servidor SMTP.

Exemplo utilizando Gmail:

```env
ACHOU_MAIL_ENABLED=true
ACHOU_MAIL_HOST=smtp.gmail.com
ACHOU_MAIL_PORT=587
ACHOU_MAIL_USER=seu.email@gmail.com
ACHOU_MAIL_PASSWORD=sua_senha_de_app
ACHOU_MAIL_FROM=seu.email@gmail.com
```

**Observações:**

- É necessário habilitar a verificação em duas etapas na conta Google.
- Utilize uma senha de aplicativo, não a senha convencional da conta.
- Para a porta 465, configure `ACHOU_MAIL_SSL=true` e `ACHOU_MAIL_STARTTLS=false`.
- O envio é assíncrono e eventuais falhas podem ser consultadas nos logs do servidor.

Caso o envio de e-mails não esteja configurado, o código de recuperação será disponibilizado nos logs do backend, exclusivamente para desenvolvimento.

---

## ☁️ Publicação na nuvem

A arquitetura de implantação utiliza a seguinte estrutura:

```
Aplicativo JavaFX
       |
       | HTTPS
       v
API REST (Docker)
       |
       v
PostgreSQL gerenciado
```

### 📍 Etapas de implantação

**1. Banco de dados**

Crie uma instância PostgreSQL em um serviço de hospedagem, como:

- Neon
- Supabase
- Render

**2. Backend**

O backend possui um `Dockerfile` próprio e pode ser hospedado em serviços compatíveis com Docker.

Na Render, é possível utilizar o arquivo `render.yaml`, localizado na raiz do projeto, por meio da opção *New → Blueprint*.

**3. Variáveis de ambiente**

Configure as credenciais do banco de dados, a chave JWT e as informações de SMTP no painel da hospedagem.

Para bancos em nuvem, utilize:

```env
ACHOU_DB_SSLMODE=require
```

**4. Cliente**

Configure o endereço público da API:

```bash
mvn javafx:run -Dachou.api=https://SEU-SERVICO.onrender.com
```

Também é possível utilizar a variável de ambiente `ACHOU_API`.

### ⚠️ Limitações do plano gratuito da Render

Algumas limitações devem ser consideradas:

- O serviço gratuito pode entrar em suspensão após 15 minutos sem tráfego, levando aproximadamente 1 minuto para voltar a funcionar.
- As portas SMTP 25, 465 e 587 são bloqueadas nos serviços gratuitos.
- Não há disco persistente nos serviços gratuitos, motivo pelo qual as imagens são armazenadas diretamente no PostgreSQL.

*Os limites podem sofrer alterações conforme as políticas da plataforma.*

---

## 🔗 Principais endpoints da API

| Método | Endpoint | Descrição |
|:---:|:---|:---|
| POST | `/api/auth/cadastro` | Cadastro de alunos |
| POST | `/api/auth/login` | Autenticação |
| POST | `/api/auth/esqueci-senha` | Solicitação de recuperação |
| POST | `/api/auth/redefinir-senha` | Redefinição de senha |
| GET | `/api/categorias` | Consulta de categorias |
| GET | `/api/cursos` | Consulta de cursos |
| GET | `/api/me` | Consulta do perfil |
| PUT | `/api/me` | Atualização do perfil |
| PUT | `/api/me/senha` | Alteração de senha |
| PUT | `/api/me/foto` | Atualização da foto |
| DELETE | `/api/me/foto` | Remoção da foto |
| GET | `/api/me/estatisticas` | Consulta de estatísticas |
| GET | `/api/publicacoes` | Listagem e filtragem |
| POST | `/api/publicacoes` | Criação de publicação |
| PUT | `/api/publicacoes/{id}/foto` | Adição de fotografia |
| PATCH | `/api/publicacoes/{id}/devolvido` | Atualização do status |
| DELETE | `/api/publicacoes/{id}` | Exclusão de publicação |
| GET | `/api/publicacoes/{id}/comentarios` | Consulta de comentários |
| POST | `/api/publicacoes/{id}/comentarios` | Criação de comentário |
| GET | `/api/arquivos/{nome}` | Consulta de arquivos |

*Observação: os endpoints de arquivos e demais recursos protegidos exigem autenticação quando especificado pela API.*

---

## 🔒 Segurança e armazenamento

O projeto implementa mecanismos para proteger as informações dos usuários:

- Senhas armazenadas utilizando BCrypt.
- Autenticação baseada em JWT.
- Códigos de recuperação armazenados somente como hash.
- Validação do tipo real dos arquivos de imagem.
- Limitação de tentativas no processo de login.
- Respostas genéricas no processo de recuperação de senha, evitando revelar a existência de contas.
- Armazenamento das fotografias diretamente no PostgreSQL.

---

## 📝 Observações técnicas e melhorias futuras

Alguns pontos foram identificados para possíveis evoluções do sistema:

- **Validação de RM:** atualmente, não existe integração com o NSA. O cadastro aceita RMs de 4 a 8 dígitos, respeitando a unicidade do RM.
- **Controle de tentativas:** o bloqueio de login é armazenado em memória e precisaria ser migrado para Redis ou banco de dados em ambientes com múltiplas instâncias.
- **Migrações de banco:** o Hibernate utiliza `ddl-auto: update`. A adoção do Flyway é recomendada para futuras evoluções do esquema.
- **Armazenamento de imagens:** o PostgreSQL atende à escala prevista para uma escola, mas serviços de armazenamento de objetos, como S3, podem ser considerados em cenários de maior volume.

---

## 🎓 Contexto acadêmico

Projeto desenvolvido no contexto acadêmico da **ETEC Professor Camargo Aranha**, com o propósito de aplicar conhecimentos de desenvolvimento de sistemas, programação orientada a objetos, arquitetura de software, persistência de dados e segurança da informação.

---

## 👨‍💻 Desenvolvimento

**CA Achou? — Achados e Perdidos**

*Tecnologia, organização e praticidade para a comunidade escolar da camargo.*
