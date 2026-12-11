# Campus Idea Board 

**Student Name:** Darren D. Fernandes  
**Course:** INEW 2434 Advanced Web Programming  
**Track:** Java Spring Boot Track + React Frontend Integration  

An interactive full-stack web application designed for students to propose, organize, and view campus clubs, academic ideas, and institutional enhancement events. This project bridges a functional React user interface with a validated, secure Java Spring Boot REST API backend layer.

## Project Architecture & URLs
The project is built as a split full-stack architecture where the user interface and data services run independently on separate local ports:
* **Frontend Client UI:** Serves dynamic user layouts via Vite on strict port allocations at: `http://localhost:5173`
* **Backend REST API:** Maps operations, handles validation, and serves JSON endpoints at: `http://localhost:8080`

### REST API Endpoints (`/api/ideas`)
* **GET `/api/ideas`**: Fetches all currently logged community submissions, returning an HTTP status of `200 OK`. If no records exist in the SQLite database, an interactive empty-state message dynamically populates in the UI view.
* **POST `/api/ideas`**: Submits a new text entry containing a unique title and category. Valid text payloads generate an HTTP status of `201 Created` along with a database-assigned tracking ID number. Malformed, empty, or spaces-only titles are rejected by both client-side rules and server-side interceptors with an explicit status code error of `400 Bad Request`.

## Prerequisites
- Java Development Kit (JDK 25.0.2)
- Apache Maven
- Node.js LTS Runtime environment
- Docker Desktop (for containerized API execution)


## Operating Instructions


###  Running the Full-Stack App (Docker Compose)
Ensure **Docker Desktop** is running. From the project root folder (where `compose.yaml` lives), run:

* **Build and start the application container:**
  ```sh
  docker compose up -d --build
  ```
* **Verify container status and view logs:**
  ```sh
  docker compose ps
  docker compose logs api
  ```
* **Navigate directly to `http://localhost:5173` in your browser to view your React app**

* **Stop and remove the application container:**
  ```sh
  docker compose down
  ```


The containerized REST API is accessible at `http://localhost:8080` (mapped to host port `8080` via `127.0.0.1:8080:8080`), including:
* Welcome route: `http://localhost:8080/api/hello`
* Ideas endpoint: `http://localhost:8080/api/ideas`




## Running Automated Test Suites

### Backend Tests
Execute core database memory unit checks and `MockMvc` endpoint routing simulations directly from the `backend` directory:
```sh
cd backend
mvn test
```

### Frontend Tests
Execute isolated validation unit assertions checking for valid strings, empty entry rejections, and spaces-only blockages directly from the `frontend` folder:
```sh
cd frontend
node --test tests/validation.test.mjs
```


## Phase 2A: Docker Concepts & Reflection
* **What is a Docker image?**  
    A Docker image is basically a read-only, self-contained package/template that bundles the compiled application(`app.jar`), runtime environment(JRE), dependencies, and startup configurations needed to run the service across any machine.
* **What is a Docker container?**  
    Docker container is a live, isolated running instance created from the Docker image. They can be started, stopped and replaced independently without modifying the image.
* **Why did your POST data disappear after replacing the container?**  
    Right now the API stores ideas in a volatile RAM(`IdeaStore`) inside the Java process rather than an external storage or a Docker volume. Running the `docker compose down` and then `docker compose up -d` will terminate the old container and start a brand-new one clearing all local data and starting a new instance.

## Phase 2B: Docker API + SQLite
### Database Configuration & Schema
* **Local Database Path:** `data/ideas.db` (configured via `app.db-path=${DB_PATH:data/ideas.db}` in `application.properties`)
* **Docker Database Path:** `/app/data/ideas.db` (set via `DB_PATH=/app/data/ideas.db` in `compose.yaml`)
* **`ideas` Table Columns (`schema.sql`):**
  * `id` (`INTEGER PRIMARY KEY`) — auto-generated unique identifier
  * `title` (`TEXT NOT NULL CHECK(length(trim(title)) > 0)`) — non-blank idea title
  * `category` (`TEXT NOT NULL CHECK(length(trim(category)) > 0)`) — non-blank idea category

### How Persistence Works
* **Table Creation:** On startup, the `IdeaRepository` constructor creates the target parent directory (`Files.createDirectories`) and executes `CREATE TABLE IF NOT EXISTS ideas (...)` via SQLite JDBC without deleting existing records.
* **Docker Volume Preservation:** In `compose.yaml`, the named volume declaration (`volumes: ideas-data:`) and service mount (`ideas-data:/app/data`) store `/app/data/ideas.db` outside the container's temporary filesystem on the host machine.
* **Why Data Disappeared in Assignment 1 vs. Now:** In Assignment 1 (Phase 2A), ideas were stored in volatile RAM (`IdeaStore`), so replacing the container wiped all records. Now, ideas are written to SQLite inside the mounted `ideas-data` Docker volume, so records remain intact across `docker compose down` and `docker compose up -d`.


## Module 3 Final: Full-Stack Validation, Security & Testing

### Technologies Used
* **Frontend:** React 19, Vite, JavaScript (ES Modules), Node.js Built-in Test Runner (`node --test`)
* **Backend:** Java 17, Spring Boot 3.5, Spring Web, Jakarta Bean Validation, JUnit 5 & MockMvc
* **Database & DevOps:** SQLite (`sqlite-jdbc`), Docker & Docker Compose (multi-container setup with named volume `ideas-data`)

### Security and Error Handling Improvements
* **Input Validation:** Added Jakarta Bean Validation (`@NotBlank`, `@Size`) on `IdeaRequest` alongside frontend whitespace checks (`isValidTitle` and non-empty category validation) so blank or spaces-only submissions are rejected with `400 Bad Request` (`"Please check your input."`).
* **SQL Injection Prevention:** `IdeaRepository` uses parameterized `PreparedStatement` queries (`?` placeholders) rather than string concatenation, backed by SQLite `CHECK(length(trim(...)) > 0)` constraints.
* **Centralized Error Handling:** Added `GlobalExceptionHandler` (`@RestControllerAdvice`) to intercept validation and `SQLException` errors cleanly without exposing internal stack traces, while the React UI displays clear offline feedback (`"Unable to connect to the server."`) and preserves form input on failed submissions.
* **Environment & CORS Hardening:** Externalized database configuration via `DB_PATH` (`.env.example`), excluded `.env` and `*.db` files in `.gitignore`, and restricted CORS in `IdeaController` to `http://localhost:5173`.

### Screenshots
Application screenshots from development and testing phases are stored in the `screenshots/` directory.
