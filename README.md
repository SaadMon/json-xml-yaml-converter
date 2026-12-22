<div align="center">

  <!-- Banner Image (Replace the path below with the actual path where you save the image in your repo) -->
  <img src="docs/first_page_readme.jpeg" alt="Format Converter Banner" width="100%" />

  <br />

  <h1>🔄 Format Converter</h1>
  <p>
    <strong>A clean, hand-coded, 2-way multi-format data transformation web service</strong><br />
    Convert seamlessly between <strong>JSON</strong>, <strong>XML</strong>, and <strong>YAML</strong> via a custom <strong>Jakarta EE (JAX-RS)</strong> REST API &amp; Vanilla Web UI.
  </p>

  <!-- Tech & Status Badges -->
  <p>
    <a href="https://your-project-name.vercel.app" target="_blank">
      <img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo on Vercel" />
    </a>
    <img src="https://img.shields.io/badge/Java-Jakarta%20EE-007396?style=for-the-badge&logo=openjdk&logoColor=white" alt="Jakarta EE" />
    <img src="https://img.shields.io/badge/Server-Tomcat%2010.1-F8DC75?style=for-the-badge&logo=apachetomcat&logoColor=black" alt="Apache Tomcat 10.1" />
    <img src="https://img.shields.io/badge/Jackson-Dataformat-6DB33F?style=for-the-badge&logo=json&logoColor=white" alt="Jackson" />
    <img src="https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JS-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="Vanilla HTML CSS JS" />
  </p>

  <p>
    <a href="#-live-demo">Live Demo</a> •
    <a href="#-features">Features</a> •
    <a href="#-how-it-works">How It Works</a> •
    <a href="#-api-reference">API Reference</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-project-structure">Project Structure</a>
  </p>

</div>

---

## 🌐 Live Demo

> 🚀 **Frontend Demo:** [**https://your-project-name.vercel.app**](https://your-project-name.vercel.app) *(Replace this placeholder link with your live Vercel URL once deployed!)*

*Note: Since the backend runs on **Apache Tomcat 10.1**, you will need to host the WAR backend separately (e.g., on Render, Railway, or a VPS with Docker) and update `API_URL` in `frontend/app.js` if you want the live Vercel frontend to talk to a remote server.*

---

## ✨ Features

| Category | Feature |
| :--- | :--- |
| 🔄 **6-Way Conversion** | Convert freely between **JSON ↔ XML**, **JSON ↔ YAML**, and **XML ↔ YAML** |
| 🧠 **Unified Tree Parsing** | Uses Jackson's common `JsonNode` tree so every format translates cleanly through a single pipeline |
| 🎨 **Clean Vanilla UI** | Zero frontend frameworks—built purely with HTML5, CSS3, and Vanilla JavaScript |
| ✨ **Editor Controls** | Includes syntax highlighting, **Load Sample**, **Format**, **Swap**, **A- / A+** font sizing, **Copy**, and **Download** |
| 🛡️ **Real-Time Validation** | Friendly `400 Bad Request` error messages for empty payloads, unsupported formats, or broken syntax |
| 🌍 **CORS Enabled** | Built-in `CorsFilter` (`@Provider`) so the frontend and backend can run on different ports or domains |

---

## 🏗️ How It Works (Request Lifecycle)

This project was built **by hand** to deeply understand the full REST API lifecycle without heavy black-box frameworks. Here is who does what when you click **Convert**:

```text
[ Browser (frontend/app.js) ]
       │
       │  1. POST /api/convertor/convert  (Content-Type: application/json)
       ▼
[ Apache Tomcat 10.1 ]
       │
       │  2. Hosts the WAR & routes HTTP request to the app
       ▼
[ Jersey (JAX-RS) ]
       │
       │  3. Deserializes JSON body ──► ConvertRequest object
       ▼
[ ConvertResource.java ]
       │
       │  4. Validates input & calls ConversionService
       ▼
[ ConversionService.java + Jackson ]  ◄── ⭐ Actual Conversion Happens Here!
       │
       │  5. Parses source string ──► JsonNode Tree ──► Serializes to target format
       ▼
[ ConvertResponse / ErrorResponse ] + [ CorsFilter ]
       │
       │  6. Returns 200 OK { "result": "..." } or 400 Bad Request { "error": "..." }
       ▼
[ Browser UI ] displays the converted output!
```

### The Core Pipeline
1. **Input**: `ConvertResource` receives `{ sourceFormat, targetFormat, content }`.
2. **Parse**: `ConversionService` uses `ObjectMapper` (JSON), `XmlMapper` (XML), or `YAMLMapper` (YAML) to read the string into a universal `JsonNode` tree.
3. **Serialize**: That same `JsonNode` tree is written back out in the requested target format with pretty-print indentation (`SerializationFeature.INDENT_OUTPUT`).

---

## 📡 API Reference

### Convert Data Format
* **Endpoint:** `POST /backend_war_exploded/api/convertor/convert`
* **Headers:** `Content-Type: application/json`

#### Request Body (`ConvertRequest`)
```json
{
  "sourceFormat": "json",
  "targetFormat": "yaml",
  "content": "{\"name\":\"Saad\"}"
}
```

#### Success Response (`200 OK` — `ConvertResponse`)
```json
{
  "result": "---\nname: \"Saad\"\n"
}
```

#### Error Response (`400 Bad Request` — `ErrorResponse`)
```json
{
  "error": "Conversion error: Unexpected character '{' (code 123) in prolog; expected '<'..."
}
```

---

## 🚀 Getting Started

### Prerequisites
* **Java JDK** (8+ compatible, JDK 11/17 recommended)
* **Maven** (for dependency management & WAR packaging)
* **Apache Tomcat 10.1**
* **IntelliJ IDEA Ultimate** (or any Java IDE)
* **Postman** (optional, for testing API endpoints)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2. Backend Setup (Tomcat 10.1)
1. Open the `backend/` project in **IntelliJ IDEA Ultimate** and let **Maven** download dependencies (`jackson-databind`, `jackson-dataformat-xml`, `jackson-dataformat-yaml`, and Jersey JAX-RS).
2. Configure **Run → Edit Configurations → Apache Tomcat 10.1**:
   * Under the **Deployment** tab, add the **WAR** (or **WAR exploded**) artifact.
   * Note the **Application context** (default: `/backend_war_exploded`).
3. Start the Tomcat server. Your API is now live at:
   ```text
   http://localhost:8080/backend_war_exploded/api/convertor/convert
   ```

### 3. Frontend Setup
1. Open `frontend/app.js` and verify `API_URL` matches your running backend:
   ```javascript
   const API_URL = "http://localhost:8080/backend_war_exploded/api/convertor/convert";
   ```
2. Serve the `frontend/` folder using a local HTTP server (do not open via `file://`):
   * **VS Code:** Use the *Live Server* extension.
   * **Python:** Run `python3 -m http.server 5500` inside `frontend/`.
3. Open the local URL in your browser, click **Load Sample**, and hit **Convert**!

---

## 📂 Project Structure

```text
format-converter/
├── docs/
│   └── banner.png                # README banner image
├── backend/
│   ├── pom.xml                   # Maven dependencies (Jackson + Jersey)
│   └── src/main/java/
│       ├── ConvertApplication.java   # @ApplicationPath("/api")
│       ├── ConvertResource.java      # @Path("/convertor/convert") POST endpoint
│       ├── ConversionService.java    # Jackson JsonNode conversion engine
│       ├── ConvertRequest.java       # Incoming JSON payload model
│       ├── ConvertResponse.java      # Success JSON response model
│       ├── ErrorResponse.java        # Error JSON response model
│       └── CorsFilter.java           # @Provider CORS response headers
├── frontend/
│   ├── index.html                # Main UI layout
│   ├── style.css                 # Styling & themes
│   └── app.js                    # API calls, syntax highlighting & UI controls
└── README.md
```

---

## 🛠️ Roadmap & Future Ideas

- [ ] Add support for **CSV** and **TOML** in `ConversionService`
- [ ] Add a `ContainerRequestFilter` to handle `OPTIONS` preflight requests explicitly
- [ ] Containerize the Tomcat 10.1 backend with a `Dockerfile` for easy cloud deployment
- [ ] Deploy the frontend to **Vercel** and connect it to a live cloud backend

---

<div align="center">
  <p>Made with ❤️ to learn the REST API lifecycle from the ground up.</p>
  <p>If this project helped you, feel free to give it a ⭐!</p>
</div>