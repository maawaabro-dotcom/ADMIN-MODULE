
import React, { useState, useEffect } from "react";
import * as pdfjsLib from "pdfjs-dist";
import "pdfjs-dist/web/pdf_viewer.css";
import { Plus, Trash2, Zap } from "lucide-react";
import { CreateQuestionPaper, GetCategories, ReleaseExamAPI } from "../services/apiHelpers";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";

// ✅ PDF Worker Setup
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// 🧩 Type Definitions
interface Category {
  id: number;
  jobCategory: string;
}

interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  setName: string;
  categoryId: number;
}

interface QuestionSet {
  setName: string;
  file: File | null;
  questions: string[];
}

//const getRandomId = () => crypto.randomUUID();

const getRandomId = () => uuidv4();


/* -------------------------------------------------------------------
   🧭 MAIN ADMIN TABS COMPONENT
------------------------------------------------------------------- */
const AdminExamTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"create" | "release">("create");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await GetCategories();
        if (response?.status === 200 && Array.isArray(response.data)) {
          setCategories(response.data);
        } else {
          toast.error("Invalid response from server");
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
        toast.error("Failed to load categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h1 className="text-2xl font-bold mb-6 text-indigo-800">
        Admin Exam Management
      </h1>

      {/* ✅ Tabs Navigation */}
      <div className="flex border-b border-gray-300 mb-6">
        <button
          onClick={() => setActiveTab("create")}
          className={`px-4 py-2 font-semibold ${activeTab === "create"
              ? "border-b-4 border-indigo-600 text-indigo-700"
              : "text-gray-500 hover:text-indigo-600"
            }`}
        >
          📝 Create Exam Paper
        </button>

        <button
          onClick={() => setActiveTab("release")}
          className={`px-4 py-2 font-semibold ${activeTab === "release"
              ? "border-b-4 border-indigo-600 text-indigo-700"
              : "text-gray-500 hover:text-indigo-600"
            }`}
        >
          🚀 Release Exam
        </button>
      </div>

      {/* ✅ Conditional Tabs */}
      {loading ? (
        <p className="text-center text-gray-600">Loading categories...</p>
      ) : activeTab === "create" ? (
        <AdminExam categories={categories} />
      ) : (
        <ReleaseExam categories={categories} />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------
   🧩 CREATE EXAM PAPER COMPONENT
------------------------------------------------------------------- */
const AdminExam: React.FC<{ categories: Category[] }> = ({ categories }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [sets, setSets] = useState<QuestionSet[]>([
    { setName: "A", file: null, questions: [] },
    { setName: "B", file: null, questions: [] },
    { setName: "C", file: null, questions: [] },
    { setName: "D", file: null, questions: [] },
  ]);

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  useEffect(() => {
    if (categories.length > 0) setSelectedCategoryId(categories[0].id);
  }, [categories]);

  const filteredQuestions = questions.filter((q) => q.categoryId === selectedCategoryId);

  // 📂 Handle PDF Upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, setName: string) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCategoryId) return;

    const updatedSets = sets.map((s) => (s.setName === setName ? { ...s, file } : s));
    setSets(updatedSets);

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const text = (textContent.items as { str: string }[])
        .map((item) => item.str)
        .join(" ");
      fullText += "\n" + text;
    }

    const questionRegex =
      /Q\d+\.\s*(.*?)A\)\s*(.*?)B\)\s*(.*?)C\)\s*(.*?)D\)\s*(.*?)Answer:\s*([A-D])/g;

    const newQuestions: Question[] = [];
    let match;
    while ((match = questionRegex.exec(fullText)) !== null) {
      const questionText = match[1].trim();
      const options = [match[2].trim(), match[3].trim(), match[4].trim(), match[5].trim()];
      const correctIndex = match[6].charCodeAt(0) - 65;

      newQuestions.push({
        id: getRandomId(),
        questionText,
        options,
        correctAnswer: options[correctIndex],
        setName,
        categoryId: selectedCategoryId,
      });
    }

    if (newQuestions.length > 0) {
      setQuestions((prev) => [...prev, ...newQuestions]);
      toast.success(`✅ Added ${newQuestions.length} questions from Set ${setName}`);
    } else {
      toast.error("⚠️ No questions found in PDF. Check formatting.");
    }
  };

  // 🧩 Manually Add Question
  const addManualQuestion = (
    questionText: string,
    options: string[],
    correctAnswer: string,
    setName: string
  ) => {
    if (!selectedCategoryId) return toast.error("Select a category first!");
    if (!questionText || options.some((o) => !o) || !correctAnswer)
      return toast.error("Please fill all fields!");
    const newQ: Question = {
      id: getRandomId(),
      questionText,
      options,
      correctAnswer,
      setName,
      categoryId: selectedCategoryId,
    };
    setQuestions((prev) => [...prev, newQ]);
    toast.success("✅ Question added manually!");
  };

  // 🧮 Create Exam Paper API Call
  const handleCreatePaper = async () => {
    if (!selectedCategoryId) return toast.error("Please select a category!");

    const setsData = ["A", "B", "C", "D"]
      .map((set) => {
        const setQuestions = questions.filter((q) => q.setName === set && q.categoryId === selectedCategoryId);
        if (setQuestions.length === 0) return null;
        return {
          setName: `Set-${set}`,
          questions: setQuestions.map((q) => ({
            questionText: q.questionText,
            optionA: q.options[0],
            optionB: q.options[1],
            optionC: q.options[2],
            optionD: q.options[3],
            correctAnswer:
              ["A", "B", "C", "D"][q.options.indexOf(q.correctAnswer)] || "",
          })),
        };
      })
      .filter(Boolean);

    const paperData = {
      paperTitle: `Exam for Category ID ${selectedCategoryId}`,
      description: `This exam belongs to category ID ${selectedCategoryId}`,
      categoryId: Number(selectedCategoryId),
      sets: setsData,
    };

    try {
      const response = await CreateQuestionPaper(selectedCategoryId!, paperData);
      if (response?.status === 200 || response?.status === 201)
        toast.success("📄 Question paper created successfully!");
      else toast.error("⚠️ Failed to create question paper.");
    } catch (err) {
      console.error("Error creating question paper:", err);
      toast.error("🚨 Error while creating question paper.");
    }
  };

  // 🧩 Manual Question Form Component
  const ManualQuestionForm = () => {
    const [questionText, setQuestionText] = useState("");
    const [options, setOptions] = useState(["", "", "", ""]);
    const [correctAnswer, setCorrectAnswer] = useState("");
    const [setName, setSetName] = useState("A");

    const handleSubmit = () => {
      addManualQuestion(questionText, options, correctAnswer, setName);
      setQuestionText("");
      setOptions(["", "", "", ""]);
      setCorrectAnswer("");
    };

    return (
      <div className="bg-white shadow p-4 rounded-lg border border-indigo-200 mb-6">
        <h3 className="font-bold text-indigo-700 mb-3 flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Add Question Manually
        </h3>
        <textarea
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          placeholder="Enter your question..."
          className="w-full border p-2 rounded mb-3"
        />
        {options.map((opt, i) => (
          <input
            key={i}
            value={opt}
            onChange={(e) => {
              const newOpts = [...options];
              newOpts[i] = e.target.value;
              setOptions(newOpts);
            }}
            placeholder={`Option ${i + 1}`}
            className="w-full border p-2 rounded mb-2"
          />
        ))}
        <select
          value={correctAnswer}
          onChange={(e) => setCorrectAnswer(e.target.value)}
          className="w-full border p-2 rounded mb-3"
        >
          <option value="">Select Correct Answer</option>
          {options.map(
            (opt, i) => opt && <option key={i} value={opt}>{`Option ${i + 1}`}</option>
          )}
        </select>

        <div className="flex gap-2 mb-3">
          {["A", "B", "C", "D"].map((set) => (
            <button
              key={set}
              onClick={() => setSetName(set)}
              className={`px-3 py-1 rounded ${setName === set ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-800"
                }`}
            >
              Set {set}
            </button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          className="w-full py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700"
        >
          Save Question
        </button>
      </div>
    );
  };

  return (
    <div>
      {/* ✅ Category Selection */}
      <div className="mb-6 flex items-center gap-4 bg-white p-4 rounded-lg shadow">
        <label className="font-semibold text-gray-700">Select Category:</label>
        <select
          value={selectedCategoryId ?? ""}
          onChange={(e) => setSelectedCategoryId(Number(e.target.value))}
          className="border p-2 rounded-lg bg-gray-50"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.jobCategory}
            </option>
          ))}
        </select>
      </div>

      {/* 📂 Upload PDFs */}
      <div className="bg-white p-4 rounded-lg shadow-md border mb-6">
        <h2 className="font-bold mb-3">Upload Question PDFs</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {sets.map((set) => (
            <div key={set.setName}>
              <h3 className="font-semibold mb-2">Set {set.setName}</h3>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => handleFileChange(e, set.setName)}
                className="border p-2 w-full rounded-md"
              />
              {set.file && <p className="text-sm text-gray-500 mt-1">Uploaded: {set.file.name}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* 🧩 Add Manually */}
      <ManualQuestionForm />

      {/* ✅ Manage Added Questions */}
      <div className="bg-white shadow p-4 rounded-lg border border-red-200 mb-6">
        <h3 className="font-bold text-red-700 mb-3 flex items-center">
          <Trash2 className="w-4 h-4 mr-2" /> Manage Questions ({filteredQuestions.length})
        </h3>
        {filteredQuestions.map((q) => (
          <div key={q.id} className="flex justify-between items-center border-b py-2">
            <span>
              [{q.setName}] {q.questionText}
            </span>
            <button
              onClick={() => setQuestions((prev) => prev.filter((x) => x.id !== q.id))}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* ✅ Create Paper Button */}
      <div className="bg-indigo-50 p-4 rounded-lg flex justify-between items-center">
        <h4 className="font-bold text-indigo-700">Selected Category ID: {selectedCategoryId}</h4>
        <button
          onClick={handleCreatePaper}
          className="py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
        >
          <Zap className="w-4 h-4 mr-2" /> Create Paper
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------
   🚀 RELEASE EXAM TAB
------------------------------------------------------------------- */
const ReleaseExam: React.FC<{ categories: Category[] }> = ({ categories }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  useEffect(() => {
    if (categories.length > 0) setSelectedCategoryId(categories[0].id);
  }, [categories]);

  const handleRelease = async () => {
    if (!selectedCategoryId) return toast.error("Please select a category!");
    try {
      const response = await ReleaseExamAPI(selectedCategoryId);
      if (response?.status === 200)
        toast.success(`✅ Exam released for category ID: ${selectedCategoryId}`);
      else toast.error("⚠️ Failed to release exam");
    } catch (err) {
      console.error("Release error:", err);
      toast.error("🚨 Error releasing exam");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow border max-w-md mx-auto">
      <h2 className="text-lg font-bold text-indigo-700 mb-4">Release Exam</h2>

      <label className="block mb-2 font-semibold text-gray-700">Select Category:</label>
      <select
        value={selectedCategoryId ?? ""}
        onChange={(e) => setSelectedCategoryId(Number(e.target.value))}
        className="border p-2 rounded w-full mb-4"
      >
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.jobCategory}
          </option>
        ))}
      </select>

      <button
        onClick={handleRelease}
        className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold"
      >
        Release Exam
      </button>
    </div>
  );
};

export default AdminExamTabs;
