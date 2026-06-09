# QuizSphere — Complete Setup & Deployment Guide

---

## PART 1 — Prerequisites (Install These First)

### 1. Java 17
- Download: https://adoptium.net/temurin/releases/?version=17
- Pick: Windows x64 .msi installer
- After install, verify:
  ```
  java -version
  ```
  Should show: openjdk version "17.x.x"

### 2. Maven
- Download: https://maven.apache.org/download.cgi
  → apache-maven-3.9.x-bin.zip
- Extract to C:\Program Files\Maven
- Add to PATH:
  System Properties → Environment Variables → Path → New → C:\Program Files\Maven\bin
- Verify:
  ```
  mvn -version
  ```

### 3. Node.js 18
- Download: https://nodejs.org/en (LTS version)
- Verify:
  ```
  node -version
  npm -version
  ```

### 4. PostgreSQL 16
- Download: https://www.postgresql.org/download/windows/
- During install:
  - Password: set something you'll remember (e.g. postgres123)
  - Port: 5432 (default)
  - Keep pgAdmin checked
- After install, open pgAdmin → right-click Databases → Create Database
  - Name: quizsphere

### 5. Git
- Download: https://git-scm.com/download/win
- Verify:
  ```
  git --version
  ```

### 6. IntelliJ IDEA (for backend)
- Download Community Edition: https://www.jetbrains.com/idea/download

### 7. VS Code (for frontend)
- Download: https://code.visualstudio.com

---

## PART 2 — Project Setup

### Step 1 — Extract the ZIP
Unzip quizsphere-full.zip to a folder, e.g.:
```
C:\Projects\quizsphere\
```

You should see:
```
quizsphere/
├── backend/
├── frontend/
├── .github/
├── .gitignore
└── README.md
```

### Step 2 — Create GitHub Repository
1. Go to https://github.com/new
2. Name: quizsphere
3. Visibility: Public
4. Do NOT check "Add README" (we already have one)
5. Click Create Repository

### Step 3 — Push code to GitHub
Open PowerShell in the quizsphere folder:
```powershell
cd C:\Projects\quizsphere
git init
git add .
git commit -m "initial commit: QuizSphere full-stack application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/quizsphere.git
git push -u origin main
```

---

## PART 3 — Run Locally

### Backend

#### Step 1 — Configure database
Open backend/src/main/resources/application.properties
Change these lines to match your PostgreSQL setup:
```
spring.datasource.url=jdbc:postgresql://localhost:5432/quizsphere
spring.datasource.username=postgres
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

#### Step 2 — Open in IntelliJ
- File → Open → select the backend/ folder
- Wait for Maven to download dependencies (first time takes 2-3 min)
- Find QuizSphereApplication.java → right-click → Run

OR run from PowerShell:
```powershell
cd C:\Projects\quizsphere\backend
mvn spring-boot:run
```

#### Step 3 — Verify backend is running
Open browser: http://localhost:8080/swagger-ui.html
You should see the QuizSphere API documentation with all endpoints listed.

The DataSeeder runs automatically on first boot:
- Creates admin user (admin / admin123)
- Creates 3 categories
- Creates 3 quizzes with 5 questions each


### Frontend

#### Step 1 — Create .env file
In the frontend/ folder, create a file named .env (copy from .env.example):
```
REACT_APP_API_URL=http://localhost:8080
```

#### Step 2 — Install dependencies and run
```powershell
cd C:\Projects\quizsphere\frontend
npm install
npm start
```

Browser opens automatically at http://localhost:3000

#### Step 3 — Test the app
1. Register a new account OR login with admin / admin123
2. Browse categories on the dashboard
3. Start a quiz — timer should count down
4. Submit — results page shows score ring
5. Check Swagger at :8080/swagger-ui.html for API docs

---

## PART 4 — AWS Deployment

### What you need
- AWS Free Tier account: https://aws.amazon.com/free
- Free tier includes: 1 EC2 t2.micro (750 hrs/month), S3 storage, CloudFront

---

### Step 1 — Launch EC2 Instance (Backend)

1. Go to AWS Console → EC2 → Launch Instance
2. Settings:
   - Name: quizsphere-backend
   - AMI: Amazon Linux 2023
   - Instance type: t2.micro (free tier)
   - Key pair: Create new → name it quizsphere-key → Download .pem file
     SAVE THIS FILE. You cannot re-download it.
   - Security Group: Allow inbound:
     - SSH (22) from your IP
     - Custom TCP (8080) from Anywhere (0.0.0.0/0)
3. Launch instance

4. Note the Public IPv4 address (e.g. 54.123.45.67)

---

### Step 2 — Install Java on EC2

Connect to EC2 (from PowerShell — use the .pem file you downloaded):
```powershell
ssh -i "C:\path\to\quizsphere-key.pem" ec2-user@YOUR_EC2_IP
```

On the EC2 instance, run:
```bash
sudo dnf update -y
sudo dnf install java-17-amazon-corretto -y
java -version
```

---

### Step 3 — Set up PostgreSQL on EC2

```bash
sudo dnf install postgresql15-server -y
sudo postgresql-setup --initdb
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Create database and user
sudo -u postgres psql
```

Inside psql:
```sql
CREATE DATABASE quizsphere;
CREATE USER quizuser WITH PASSWORD 'StrongPassword123!';
GRANT ALL PRIVILEGES ON DATABASE quizsphere TO quizuser;
\q
```

Edit pg_hba.conf to allow password auth:
```bash
sudo nano /var/lib/pgsql/data/pg_hba.conf
```
Change the line:
```
local   all   all   peer
```
To:
```
local   all   all   md5
```
Then restart:
```bash
sudo systemctl restart postgresql
```

---

### Step 4 — Build and Upload Backend JAR

On your local machine (PowerShell):
```powershell
cd C:\Projects\quizsphere\backend
mvn clean package -DskipTests
```
This creates: backend/target/quizsphere-backend-0.0.1-SNAPSHOT.jar

Upload to EC2:
```powershell
scp -i "C:\path\to\quizsphere-key.pem" target/quizsphere-backend-0.0.1-SNAPSHOT.jar ec2-user@YOUR_EC2_IP:/home/ec2-user/
```

---

### Step 5 — Run Backend on EC2

SSH back into EC2:
```bash
nohup java -jar quizsphere-backend-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url=jdbc:postgresql://localhost:5432/quizsphere \
  --spring.datasource.username=quizuser \
  --spring.datasource.password=StrongPassword123! \
  --app.jwt.secret=YourSuperSecretJWTKeyThatIsAtLeast32CharsLong123456 \
  --app.cors.allowed-origins=https://YOUR_CLOUDFRONT_URL \
  > app.log 2>&1 &
```

Test it:
```
http://YOUR_EC2_IP:8080/swagger-ui.html
```
Should show Swagger UI.

---

### Step 6 — S3 Bucket (Frontend)

1. Go to AWS Console → S3 → Create Bucket
   - Name: quizsphere-frontend-YOUR_USERNAME (must be globally unique)
   - Region: us-east-1
   - Uncheck "Block all public access"
   - Confirm the warning checkbox

2. After creation → Properties tab → Static website hosting → Enable
   - Index document: index.html
   - Error document: index.html (important for React Router)

3. Permissions tab → Bucket Policy → paste this (replace YOUR_BUCKET_NAME):
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
    }
  ]
}
```

---

### Step 7 — CloudFront Distribution

1. AWS Console → CloudFront → Create Distribution
2. Settings:
   - Origin domain: select your S3 bucket
   - Default root object: index.html
   - Price class: Use only North America and Europe (cheapest)
3. Create distribution
4. Note the Distribution domain name (e.g. d1234abcd.cloudfront.net)
   This is your frontend URL.

5. Add a custom error page:
   Error Responses tab → Create custom error response:
   - HTTP error code: 403
   - Response page path: /index.html
   - HTTP response code: 200
   (Repeat for 404)

---

### Step 8 — Build and Deploy Frontend

On your local machine, update frontend/.env:
```
REACT_APP_API_URL=http://YOUR_EC2_IP:8080
```

Build:
```powershell
cd C:\Projects\quizsphere\frontend
npm run build
```

Install AWS CLI if not installed:
- https://aws.amazon.com/cli/
- Run: aws configure (enter your AWS Access Key ID and Secret)

Upload to S3:
```powershell
aws s3 sync build/ s3://YOUR_BUCKET_NAME --delete
```

Invalidate CloudFront cache:
```powershell
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

Your app is now live at: https://YOUR_CLOUDFRONT_DOMAIN

---

### Step 9 — Update CORS on Backend

SSH into EC2, stop the running app:
```bash
pkill -f quizsphere
```

Restart with your actual CloudFront URL in CORS:
```bash
nohup java -jar quizsphere-backend-0.0.1-SNAPSHOT.jar \
  --spring.datasource.url=jdbc:postgresql://localhost:5432/quizsphere \
  --spring.datasource.username=quizuser \
  --spring.datasource.password=StrongPassword123! \
  --app.jwt.secret=YourSuperSecretJWTKeyThatIsAtLeast32CharsLong123456 \
  --app.cors.allowed-origins=https://YOUR_CLOUDFRONT_DOMAIN \
  > app.log 2>&1 &
```

---

## PART 5 — GitHub Actions CI/CD

Once the app is running manually, add CI/CD so every git push auto-deploys.

### Step 1 — Generate AWS Access Keys
AWS Console → IAM → Users → Your User → Security Credentials
→ Create Access Key → CLI → Download

### Step 2 — Add GitHub Secrets
Go to your GitHub repo → Settings → Secrets and Variables → Actions → New Secret

Add these one by one:
| Secret Name | Value |
|---|---|
| EC2_HOST | Your EC2 public IP |
| EC2_USER | ec2-user |
| EC2_SSH_KEY | Contents of your .pem file (open in Notepad, copy all) |
| DB_URL | jdbc:postgresql://localhost:5432/quizsphere |
| DB_USERNAME | quizuser |
| DB_PASSWORD | StrongPassword123! |
| JWT_SECRET | YourSuperSecretJWTKeyThatIsAtLeast32CharsLong123456 |
| CORS_ORIGINS | https://YOUR_CLOUDFRONT_DOMAIN |
| AWS_ACCESS_KEY_ID | From IAM step above |
| AWS_SECRET_ACCESS_KEY | From IAM step above |
| S3_BUCKET | YOUR_BUCKET_NAME |
| CF_DISTRIBUTION_ID | Your CloudFront distribution ID |
| REACT_APP_API_URL | http://YOUR_EC2_IP:8080 |

### Step 3 — Push to trigger pipeline
```powershell
git add .
git commit -m "add: deployment configuration"
git push
```

Go to GitHub → Actions tab — you'll see the pipeline running.
Green checkmark = deployed.

---

## PART 6 — What to Put on Your Resume

Once live, update the QuizSphere bullet in your resume:

Project line:
QuizSphere — Interactive Learning Platform | Java 17, Spring Boot 3, React, TypeScript, Redux, PostgreSQL, AWS EC2/S3/CloudFront, Docker, GitHub Actions

Bullets:
- Built a full-stack quiz platform with a Spring Boot REST backend and React/TypeScript frontend, deployed on AWS EC2 with a PostgreSQL database and static frontend served via S3 + CloudFront
- Implemented JWT-based authentication with Spring Security, role-based access control (USER/ADMIN), and stateless session management across all API endpoints
- Automated CI/CD pipeline using GitHub Actions — on every push to main, the backend JAR is built, uploaded to EC2, and the React build is synced to S3 with CloudFront cache invalidation
- Swagger/OpenAPI documentation auto-generated and live at the deployed URL, covering all authentication, quiz, and submission endpoints

---

## Troubleshooting

**Backend won't start**
- Check Java version: java -version (needs 17)
- Check PostgreSQL is running: services.msc → find PostgreSQL
- Check application.properties DB password matches yours

**Frontend shows blank page**
- Open browser DevTools → Console → look for API errors
- Make sure REACT_APP_API_URL in .env matches your backend URL
- Make sure backend is running on :8080

**EC2 connection refused on port 8080**
- Check Security Group inbound rules include TCP 8080
- Check app is running: ps aux | grep java

**CloudFront shows old version**
- Run the invalidation command again
- Wait 2-3 minutes for propagation

**CORS errors in browser**
- Make sure backend CORS_ORIGINS exactly matches your frontend URL (no trailing slash)
