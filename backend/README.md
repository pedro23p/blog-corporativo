# API Blog — Backend Laravel 10

API de autenticação (JWT) e CRUD de posts desenvolvida com **Laravel 10** e **PHP 8.2+**.

---

## ⚙️ Stack

- **PHP** ≥ 8.2  
- **Composer** ≥ 2.5  
- **Laravel** 10.x  
- **MySQL** 8+ (ou MariaDB 10.4+)  
- **JWT Auth** (`tymon/jwt-auth`)  
- Extensões PHP necessárias:
  - `mbstring`
  - `openssl`
  - `tokenizer`
  - `xml`
  - `ctype`
  - `json`

---

## 🧭 Passo a passo para rodar o projeto

### 1 Clonar o repositório

git clone https://github.com/pedro23p/blog-corporativo.git
cd blog-corporativo

### 2 Instalar as dependências
composer install


### 3 Criar o arquivo .env
cp .env.example .env


### 4 Gerar a chave da aplicação
php artisan key:generate

### 5 Configurar o banco de dados
Abra o arquivo .env e atualize as credenciais conforme seu ambiente local:
'exemplo':
- DB_CONNECTION=mysql
- DB_HOST=127.0.0.1
- DB_PORT=3306
- DB_DATABASE=api_blog
- DB_USERNAME=root
- DB_PASSWORD=secret

### 6 Gerar o segredo JWT
php artisan jwt:secret


### 7 Executar as migrations e seeders
php artisan migrate --seed


### Subir o servidor local
php artisan serve


### Seeds

Email: ayrtonsenna@hotmail.com
Senha: 12345678
