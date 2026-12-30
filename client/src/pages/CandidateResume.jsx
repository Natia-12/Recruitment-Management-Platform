import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  FileText,
  Upload,
  Trash2,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

const CandidateResume = () => {
  const fileInputRef = useRef(null);

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadResume = async () => {
      try {
        const response = await api.get("/candidates/profile/me");

        if (isActive) {
          setResume(response.data.profile?.resume || null);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.message ||
              "Unable to load your resume information."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadResume();

    return () => {
      isActive = false;
    };
  }, []);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");
    setError("");

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setError("Please select a PDF or DOCX resume.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your resume must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setUploading(true);

    try {
      const response = await api.post(
        "/candidates/profile/resume",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setResume(response.data.resume);
      setMessage(response.data.message || "Resume uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Resume upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.get("/candidates/profile/resume", {
        responseType: "blob",
      });

      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");

      anchor.href = blobUrl;
      anchor.download = resume?.originalName || "candidate-resume.pdf";

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.URL.revokeObjectURL(blobUrl);
      setMessage("Resume downloaded successfully.");
    } catch {
      setError("Unable to download your resume.");
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your uploaded resume?"
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      const response = await api.delete("/candidates/profile/resume");
      setResume(null);
      setMessage(response.data.message || "Resume deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete your resume."
      );
    } finally {
      setDeleting(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "Unknown size";
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (date) => {
    if (!date) return "Unknown date";

    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/candidate/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-blue-600">
            Candidate workspace
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            My Resume
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Upload your latest PDF or DOCX resume. Employers will receive your resume when you apply for jobs.
          </p>
        </div>

        {message && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
            <CheckCircle2 size={19} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <FileText size={25} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Resume document
              </h2>
              <p className="text-sm text-slate-500">
                PDF or DOCX format · Maximum file size 5 MB
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-500">
              <LoaderCircle className="mr-3 animate-spin" size={22} />
              Loading resume information...
            </div>
          ) : resume?.storedName ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-white p-3 text-green-700 shadow-sm">
                    <FileText size={25} />
                  </div>

                  <div className="min-w-0">
                    <p className="break-all font-bold text-slate-900">
                      {resume.originalName || "Candidate resume.pdf"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatFileSize(resume.size)} · Uploaded{" "}
                      {formatDate(resume.uploadedAt)}
                    </p>

                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-green-700">
                      <CheckCircle2 size={14} />
                      Resume uploaded
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
                  >
                    {downloading ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Download size={16} />
                    )}
                    Download
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    {deleting ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-5 border-t border-green-200 pt-5">
                <p className="mb-3 text-sm font-semibold text-slate-700">
                  Replace your current resume
                </p>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {uploading ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Upload size={17} />
                  )}
                  {uploading ? "Uploading..." : "Upload new resume"}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <Upload size={29} />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                No resume uploaded yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Upload your latest resume in PDF format to make it available
                when applying for job opportunities.
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
              >
                {uploading ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Upload size={18} />
                )}
                {uploading ? "Uploading..." : "Choose Resume"}
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleUpload}
            className="hidden"
          />
        </div>

        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <h3 className="font-bold text-blue-900">Resume tips</h3>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-blue-800">
            <li>Use a clear and professional PDF or DOCX document.</li>
            <li>Keep your contact information and experience up to date.</li>
            <li>Upload your latest PDF or DOCX resume before applying for jobs.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CandidateResume;
