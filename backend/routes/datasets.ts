import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { parse as parseCSV } from "csv-parse/sync";
import { Dataset } from "../types";
import { uploadToShelby } from "../services/shelbyService";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// --- Persistence ---
const DATA_FILE = path.join(__dirname, "../data/datasets.json");

function loadDatasets(): Dataset[] {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch {
    return [];
  }
}

function saveDatasets(data: Dataset[]) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Seed data (with fake previews since they have no real file)
const seedDatasets: Dataset[] = [
  {
    id: "ds_001",
    name: "Customer Churn Prediction",
    description: "Telecom customer dataset with 21 features for predicting churn.",
    format: "CSV",
    sizeBytes: 5242880,
    rowCount: 7043,
    tags: ["Tabular", "Finance", "Classification"],
    columns: ["customerID", "gender", "SeniorCitizen", "Partner", "Dependents", "tenure", "PhoneService", "MonthlyCharges", "TotalCharges", "Churn"],
    createdAt: "2024-01-15T10:00:00Z",
    owner: "0x1234...abcd",
    shelbyRef: "shelby_ref_001",
  },
  {
    id: "ds_002",
    name: "IMDB Movie Reviews",
    description: "50,000 movie reviews for sentiment analysis.",
    format: "JSON",
    sizeBytes: 67108864,
    rowCount: 50000,
    tags: ["NLP", "Sentiment Analysis"],
    columns: ["review", "sentiment", "split"],
    createdAt: "2024-02-20T14:30:00Z",
    owner: "0x5678...efgh",
    shelbyRef: "shelby_ref_002",
  },
  {
    id: "ds_003",
    name: "CIFAR-10 Image Set",
    description: "60,000 32x32 color images in 10 classes.",
    format: "Parquet",
    sizeBytes: 178257920,
    rowCount: 60000,
    tags: ["Computer Vision", "Images", "Classification"],
    columns: ["image_id", "pixel_data", "label"],
    createdAt: "2024-03-10T09:15:00Z",
    owner: "0x9abc...ijkl",
    shelbyRef: "shelby_ref_003",
  },
];

// Initialize
let datasets = loadDatasets();
if (datasets.length === 0) {
  datasets = [...seedDatasets];
  saveDatasets(datasets);
}

// --- File Parser ---
function parseFile(file: Express.Multer.File): { columns: string[]; rowCount: number; previewRows: any[] } {
  const content = file.buffer.toString("utf-8");
  const ext = file.originalname.split(".").pop()?.toLowerCase() || "";

  let rows: any[] = [];
  let columns: string[] = [];

  if (ext === "csv") {
    const records = parseCSV(content, { columns: true, skip_empty_lines: true, trim: true });
    if (records.length > 0) {
      columns = Object.keys(records[0]);
      rows = records;
    }
  } else if (ext === "json" || ext === "jsonl") {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        rows = parsed;
        if (rows.length > 0) columns = Object.keys(rows[0]);
      } else if (typeof parsed === "object" && parsed !== null) {
        const dataArray = parsed.data || parsed.records || parsed.results;
        if (Array.isArray(dataArray)) {
          rows = dataArray;
          if (rows.length > 0) columns = Object.keys(rows[0]);
        } else {
          rows = [parsed];
          columns = Object.keys(parsed);
        }
      }
    } catch {
      const lines = content.split("\n").filter((l) => l.trim());
      rows = lines.map((line) => {
        try { return JSON.parse(line); } catch { return { raw: line }; }
      }).filter((r) => r !== null);
      if (rows.length > 0) columns = Object.keys(rows[0]);
    }
  } else if (ext === "txt") {
    const lines = content.split("\n").filter((l) => l.trim());
    rows = lines.map((line, i) => ({ line: i + 1, text: line }));
    columns = ["line", "text"];
  } else {
    const lines = content.split("\n").filter((l) => l.trim());
    rows = lines.map((line, i) => ({ line: i + 1, text: line }));
    columns = ["line", "text"];
  }

  return {
    columns,
    rowCount: rows.length,
    previewRows: rows.slice(0, 100),
  };
}

// --- Routes ---
router.get("/", (_req, res) => {
  res.json(datasets);
});

router.get("/:id", (req, res) => {
  const ds = datasets.find((d) => d.id === req.params.id);
  if (!ds) return res.status(404).json({ error: "Dataset not found" });

  const preview = ds.previewRows && ds.previewRows.length > 0
    ? ds.previewRows.slice(0, 50)
    : generateFakePreview(ds, 0, 50);

  res.json({ dataset: ds, preview });
});

router.delete("/:id", (req, res) => {
  const index = datasets.findIndex((d) => d.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Dataset not found" });

  const deleted = datasets[index];
  datasets.splice(index, 1);
  saveDatasets(datasets);
  res.json({ success: true, deleted });
});

router.get("/:id/stream", (req, res) => {
  const ds = datasets.find((d) => d.id === req.params.id);
  if (!ds) return res.status(404).json({ error: "Dataset not found" });

  const offset = parseInt(req.query.offset as string) || 0;
  const limit = parseInt(req.query.limit as string) || 100;

  let rows: any[] = [];

  if (ds.previewRows && ds.previewRows.length > 0) {
    rows = ds.previewRows.slice(offset, offset + limit);
    const hasMore = offset + limit < ds.previewRows.length;
    res.json({ rows, hasMore });
  } else {
    rows = generateFakePreview(ds, offset, limit);
    res.json({ rows, hasMore: offset + limit < ds.rowCount });
  }
});


router.post("/upload", upload.single("file"), async (req, res) => {
  const file = req.file;
  const metadata = JSON.parse(req.body.metadata || "{}");

  if (!file || !metadata.name) {
    return res.status(400).json({ error: "File and name are required" });
  }

  const parsed = parseFile(file);

  const shelbyResult = await uploadToShelby(file.buffer, file.originalname, metadata.owner || "0xanonymous");

  const newDataset: Dataset = {
    id: "ds_" + Math.random().toString(36).slice(2, 8),
    name: metadata.name,
    description: metadata.description || "",
    format: file.originalname.split(".").pop()?.toUpperCase() || "UNKNOWN",
    sizeBytes: file.size,
    rowCount: parsed.rowCount,
    tags: metadata.tags ? metadata.tags.split(",").map((t: string) => t.trim()).filter(Boolean) : [],
    columns: parsed.columns.length > 0 ? parsed.columns : ["feature_1", "feature_2", "feature_3"],
    createdAt: new Date().toISOString(),
    owner: metadata.owner || "0xanonymous",
    shelbyRef: shelbyResult.shelbyRef,
    previewRows: parsed.previewRows,
  };

  datasets.unshift(newDataset);
  saveDatasets(datasets);
  res.json({ success: true, dataset: newDataset });
});

function generateFakePreview(dataset: Dataset, offset: number, limit: number) {
  const rows = [];
  for (let i = offset; i < Math.min(offset + limit, dataset.rowCount); i++) {
    const row: Record<string, any> = { id: i + 1 };
    dataset.columns.forEach((col) => {
      if (col.toLowerCase().includes("id")) row[col] = `ID_${100000 + i}`;
      else if (col.toLowerCase().includes("gender")) row[col] = i % 2 === 0 ? "Male" : "Female";
      else if (col.toLowerCase().includes("charges")) row[col] = (Math.random() * 100 + 20).toFixed(2);
      else if (col.toLowerCase().includes("sentiment")) row[col] = i % 3 === 0 ? "positive" : "negative";
      else if (col.toLowerCase().includes("review")) row[col] = `This movie was ${i % 2 === 0 ? "absolutely amazing" : "terrible and boring"}...`;
      else if (col.toLowerCase().includes("label")) row[col] = ["airplane", "automobile", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"][i % 10];
      else row[col] = `value_${i}`;
    });
    rows.push(row);
  }
  return rows;
}

export default router;