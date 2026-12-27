import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  GraduationCap,
  Plus,
  Save,
  Trash2,
  UserRound,
  Globe,
  Code,
  MapPin,
  LoaderCircle,
  X,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/useAuth.js";

const emptyEducation = {
  institution: "",
  qualification: "",
  fieldOfStudy: "",
  startDate: "",
  endDate: "",
  currentlyStudying: false,
  description: "",
};

const emptyExperience = {
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  currentlyWorking: false,
  description: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function CandidateProfile() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [skillInput, setSkillInput] = useState("");

  const [form, setForm] = useState({
    professionalTitle: "",
    summary: "",
    location: "",
    education: [],
    experience: [],
    skills: [],
    portfolioUrl: "",
    linkedInUrl: "",
    githubUrl: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/candidates/profile/me");
        const profile = response.data.profile || {};

        setForm({
          professionalTitle: profile.professionalTitle || "",
          summary: profile.summary || "",
          location: profile.location || "",
          education: profile.education || [],
          experience: profile.experience || [],
          skills: profile.skills || [],
          portfolioUrl: profile.portfolioUrl || "",
          linkedInUrl: profile.linkedInUrl || "",
          githubUrl: profile.githubUrl || "",
        });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateArrayItem = (arrayName, index, field, value) => {
    setForm((previous) => ({
      ...previous,
      [arrayName]: previous[arrayName].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addEducation = () => {
    setForm((previous) => ({
      ...previous,
      education: [...previous.education, { ...emptyEducation }],
    }));
  };

  const removeEducation = (index) => {
    setForm((previous) => ({
      ...previous,
      education: previous.education.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const addExperience = () => {
    setForm((previous) => ({
      ...previous,
      experience: [...previous.experience, { ...emptyExperience }],
    }));
  };

  const removeExperience = (index) => {
    setForm((previous) => ({
      ...previous,
      experience: previous.experience.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    const alreadyExists = form.skills.some(
      (item) => item.toLowerCase() === skill.toLowerCase(),
    );

    if (!alreadyExists) {
      setForm((previous) => ({
        ...previous,
        skills: [...previous.skills, skill],
      }));
    }

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setForm((previous) => ({
      ...previous,
      skills: previous.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.put("/candidates/profile/me", form);

      const updatedProfile = response.data.profile;

      setForm({
        professionalTitle: updatedProfile.professionalTitle || "",
        summary: updatedProfile.summary || "",
        location: updatedProfile.location || "",
        education: updatedProfile.education || [],
        experience: updatedProfile.experience || [],
        skills: updatedProfile.skills || [],
        portfolioUrl: updatedProfile.portfolioUrl || "",
        linkedInUrl: updatedProfile.linkedInUrl || "",
        githubUrl: updatedProfile.githubUrl || "",
      });

      setSuccess("Your profile has been updated successfully.");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoaderCircle className="animate-spin text-blue-600" size={36} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <Link
              to="/candidate/dashboard"
              className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
              Edit Your Profile
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Build a professional profile that helps employers understand your
              experience.
            </p>
          </div>

          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:flex">
            <UserRound size={24} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        {/* Feedback */}
        {error && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Basic Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <SectionHeading
              icon={UserRound}
              title="Professional Information"
              description="Introduce yourself and describe your professional identity."
            />

            <div className="mb-5">
              <label className={labelClass}>Full Name</label>
              <input
                value={user?.fullName || ""}
                disabled
                className={`${inputClass} cursor-not-allowed bg-slate-50`}
              />
              <p className="mt-1 text-xs text-slate-400">
                Your name is managed through your account.
              </p>
            </div>

            <div className="mb-5">
              <label className={labelClass}>Professional Title</label>
              <input
                name="professionalTitle"
                value={form.professionalTitle}
                onChange={handleChange}
                placeholder="e.g. Junior Full Stack Developer"
                maxLength={120}
                className={inputClass}
              />
            </div>

            <div className="mb-5">
              <label className={labelClass}>Professional Summary</label>
              <textarea
                name="summary"
                value={form.summary}
                onChange={handleChange}
                rows={5}
                maxLength={2000}
                placeholder="Write a short introduction about your background, strengths, and career goals..."
                className={inputClass}
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {form.summary.length}/2000 characters
              </p>
            </div>

            <div>
              <label className={labelClass}>Location</label>
              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Addis Ababa, Ethiopia"
                  maxLength={150}
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>
          </section>

          {/* Education */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <SectionHeading
                icon={GraduationCap}
                title="Education"
                description="Add your academic qualifications and educational background."
              />

              <button
                type="button"
                onClick={addEducation}
                className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-600 transition hover:bg-blue-100"
              >
                <Plus size={17} />
                Add Education
              </button>
            </div>

            {form.education.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                <GraduationCap
                  size={30}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="text-sm text-slate-500">
                  No education added yet.
                </p>
              </div>
            )}

            <div className="space-y-6">
              {form.education.map((item, index) => (
                <div
                  key={item._id || index}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Education #{index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeEducation(index)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      aria-label="Remove education"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Institution</label>
                      <input
                        value={item.institution || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            index,
                            "institution",
                            e.target.value,
                          )
                        }
                        placeholder="University or college"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Qualification</label>
                      <input
                        value={item.qualification || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            index,
                            "qualification",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. Bachelor's Degree"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Field of Study</label>
                      <input
                        value={item.fieldOfStudy || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            index,
                            "fieldOfStudy",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. Computer Science"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Start Date</label>
                      <input
                        type="date"
                        value={item.startDate?.slice(0, 10) || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            index,
                            "startDate",
                            e.target.value,
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>End Date</label>
                      <input
                        type="date"
                        value={item.endDate?.slice(0, 10) || ""}
                        disabled={item.currentlyStudying}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            index,
                            "endDate",
                            e.target.value,
                          )
                        }
                        className={`${inputClass} disabled:bg-slate-100`}
                      />
                    </div>

                    <div className="flex items-center pt-7">
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={Boolean(item.currentlyStudying)}
                          onChange={(e) => {
                            updateArrayItem(
                              "education",
                              index,
                              "currentlyStudying",
                              e.target.checked,
                            );

                            if (e.target.checked) {
                              updateArrayItem(
                                "education",
                                index,
                                "endDate",
                                "",
                              );
                            }
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                        Currently studying here
                      </label>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={3}
                      value={item.description || ""}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "description",
                          e.target.value,
                        )
                      }
                      placeholder="Additional information about your studies..."
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <SectionHeading
                icon={BriefcaseBusiness}
                title="Work Experience"
                description="Show employers where you have worked and what you have accomplished."
              />

              <button
                type="button"
                onClick={addExperience}
                className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-600 transition hover:bg-blue-100"
              >
                <Plus size={17} />
                Add Experience
              </button>
            </div>

            {form.experience.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                <BriefcaseBusiness
                  size={30}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="text-sm text-slate-500">
                  No work experience added yet.
                </p>
              </div>
            )}

            <div className="space-y-6">
              {form.experience.map((item, index) => (
                <div
                  key={item._id || index}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Experience #{index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeExperience(index)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      aria-label="Remove experience"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Company</label>
                      <input
                        value={item.company || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "company",
                            e.target.value,
                          )
                        }
                        placeholder="Company name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Position</label>
                      <input
                        value={item.position || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "position",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. Frontend Developer"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Location</label>
                      <input
                        value={item.location || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "location",
                            e.target.value,
                          )
                        }
                        placeholder="City, Country"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Start Date</label>
                      <input
                        type="date"
                        value={item.startDate?.slice(0, 10) || ""}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "startDate",
                            e.target.value,
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>End Date</label>
                      <input
                        type="date"
                        value={item.endDate?.slice(0, 10) || ""}
                        disabled={item.currentlyWorking}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            index,
                            "endDate",
                            e.target.value,
                          )
                        }
                        className={`${inputClass} disabled:bg-slate-100`}
                      />
                    </div>

                    <div className="flex items-center pt-7">
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={Boolean(item.currentlyWorking)}
                          onChange={(e) => {
                            updateArrayItem(
                              "experience",
                              index,
                              "currentlyWorking",
                              e.target.checked,
                            );

                            if (e.target.checked) {
                              updateArrayItem(
                                "experience",
                                index,
                                "endDate",
                                "",
                              );
                            }
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                        I currently work here
                      </label>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={3}
                      value={item.description || ""}
                      onChange={(e) =>
                        updateArrayItem(
                          "experience",
                          index,
                          "description",
                          e.target.value,
                        )
                      }
                      placeholder="Describe your responsibilities and achievements..."
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Skills */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <SectionHeading
              icon={BriefcaseBusiness}
              title="Skills"
              description="Add technical and professional skills that demonstrate your abilities."
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="e.g. React, JavaScript, Node.js"
                className={inputClass}
              />

              <button
                type="button"
                onClick={addSkill}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <Plus size={17} />
                Add Skill
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
                >
                  {skill}

                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-blue-400 hover:text-red-600"
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={15} />
                  </button>
                </span>
              ))}

              {form.skills.length === 0 && (
                <p className="text-sm text-slate-400">
                  Your skills will appear here.
                </p>
              )}
            </div>
          </section>

          {/* Professional Links */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <SectionHeading
              icon={Globe}
              title="Professional Links"
              description="Help employers explore your work and professional presence."
            />

            <div className="space-y-5">
              <div>
                <label className={labelClass}>Portfolio Website</label>
                <div className="relative">
                  <Globe
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    name="portfolioUrl"
                    type="url"
                    value={form.portfolioUrl}
                    onChange={handleChange}
                    placeholder="https://yourportfolio.com"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>LinkedIn Profile</label>
                <div className="relative">
                  <BriefcaseBusiness
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="linkedInUrl"
                    type="url"
                    value={form.linkedInUrl}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/yourprofile"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>GitHub Profile</label>
                <div className="relative">
                  <Code
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    name="githubUrl"
                    type="url"
                    value={form.githubUrl}
                    onChange={handleChange}
                    placeholder="https://github.com/yourusername"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Save */}
          <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/candidate/dashboard")}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving Profile...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default CandidateProfile;
