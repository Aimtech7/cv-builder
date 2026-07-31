import dummy from "@/data/dummy";
import { normalizeResumeData } from "@/lib/resumeModel";

const LOCAL_STORAGE_KEY = "ai_cv_resumes";

/**
 * Helper to get resumes from LocalStorage
 */
const getStoredResumes = () => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!data) {
      const initialResume = normalizeResumeData({
        documentId: "default-resume-1",
        id: "default-resume-1",
        title: "Full Stack Resume",
        resumeId: "default-resume-1",
        userEmail: "alex.morgan@example.com",
        userName: "Alex Morgan",
        themeColor: dummy.themeColor || "#9f5bff",
        firstName: dummy.firstName || "Alex",
        lastName: dummy.lastName || "Morgan",
        jobTitle: dummy.jobTitle || "Full Stack Developer",
        address: dummy.address || "525 N Tryon Street, NC 28117",
        phone: "(123)-456-7890",
        email: "alex.morgan@example.com",
        summery: dummy.summery,
        Experience: dummy.experience || [],
        experience: dummy.experience || [],
        education: dummy.education || [],
        skills: dummy.skills || [],
      });
      const initialList = [initialResume];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialList));
      return initialList;
    }
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed.map(normalizeResumeData) : [];
  } catch (err) {
    console.error("Error reading resumes from localStorage:", err);
    return [];
  }
};

/**
 * Helper to save resumes to LocalStorage
 */
const saveStoredResumes = (resumes) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(resumes));
  } catch (err) {
    console.error("Error saving resumes to localStorage:", err);
  }
};

const CreateNewResume = async (data) => {
  const resumes = getStoredResumes();
  const resumeData = data?.data || {};
  const newDocumentId = "res_" + Date.now();

  const newResume = normalizeResumeData({
    documentId: newDocumentId,
    id: newDocumentId,
    title: resumeData.title || "Untitled Resume",
    resumeId: resumeData.resumeId || newDocumentId,
    userEmail: resumeData.userEmail || "alex.morgan@example.com",
    userName: resumeData.userName || "Alex Morgan",
    themeColor: "#9f5bff",
    firstName: "Alex",
    lastName: "Morgan",
    jobTitle: "Full Stack Developer",
    address: "525 N Tryon Street, NC 28117",
    phone: "(123)-456-7890",
    email: resumeData.userEmail || "alex.morgan@example.com",
    summery: dummy.summery,
    Experience: dummy.experience || [],
    experience: dummy.experience || [],
    education: dummy.education || [],
    skills: dummy.skills || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  resumes.push(newResume);
  saveStoredResumes(resumes);

  return {
    data: {
      data: newResume,
    },
  };
};

const GetUserResumes = async (userEmail) => {
  const resumes = getStoredResumes();
  const filtered = userEmail
    ? resumes.filter((r) => r.userEmail === userEmail || !r.userEmail)
    : resumes;

  return {
    data: {
      data: filtered.map(normalizeResumeData),
    },
  };
};

const UpdateResumeDetail = async (id, data, currentUserEmail) => {
  const resumes = getStoredResumes();
  const index = resumes.findIndex(
    (r) => r.documentId === id || r.resumeId === id || String(r.id) === String(id)
  );

  const updateFields = data?.data || {};

  if (index !== -1) {
    if (currentUserEmail && resumes[index].userEmail && resumes[index].userEmail !== currentUserEmail) {
      throw new Error("Unauthorized: You do not own this resume.");
    }

    const merged = {
      ...resumes[index],
      ...updateFields,
      updatedAt: new Date().toISOString(),
    };
    const updated = normalizeResumeData(merged);
    resumes[index] = updated;
    saveStoredResumes(resumes);
    return {
      data: {
        data: updated,
      },
    };
  } else {
    const newResume = normalizeResumeData({
      documentId: id,
      resumeId: id,
      id: id,
      userEmail: currentUserEmail || "",
      ...updateFields,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    resumes.push(newResume);
    saveStoredResumes(resumes);
    return {
      data: {
        data: newResume,
      },
    };
  }
};

const GetResumeById = async (id) => {
  const resumes = getStoredResumes();
  const found = resumes.find(
    (r) => r.documentId === id || r.resumeId === id || String(r.id) === String(id)
  );

  if (found) {
    return {
      data: {
        data: normalizeResumeData(found),
      },
    };
  }

  const fallbackResume = normalizeResumeData({
    documentId: id,
    resumeId: id,
    title: "Full Stack Resume",
    themeColor: dummy.themeColor || "#9f5bff",
    firstName: dummy.firstName || "Alex",
    lastName: dummy.lastName || "Morgan",
    jobTitle: dummy.jobTitle || "Full Stack Developer",
    address: dummy.address || "525 N Tryon Street, NC 28117",
    phone: "(123)-456-7890",
    email: "alex.morgan@example.com",
    summery: dummy.summery,
    Experience: dummy.experience || [],
    experience: dummy.experience || [],
    education: dummy.education || [],
    skills: dummy.skills || [],
  });

  return {
    data: {
      data: fallbackResume,
    },
  };
};

const DuplicateResumeById = async (id, currentUserEmail) => {
  const resumes = getStoredResumes();
  const target = resumes.find(
    (r) => r.documentId === id || r.resumeId === id || String(r.id) === String(id)
  );

  if (!target) throw new Error("Resume not found for duplication.");

  if (currentUserEmail && target.userEmail && target.userEmail !== currentUserEmail) {
    throw new Error("Unauthorized: You do not have permission to duplicate this resume.");
  }

  const newId = "res_" + Date.now();
  const now = new Date().toISOString();

  const duplicated = normalizeResumeData({
    ...target,
    documentId: newId,
    resumeId: newId,
    id: newId,
    title: `${target.title || "Resume"} — Copy`,
    createdAt: now,
    updatedAt: now,
  });

  resumes.push(duplicated);
  saveStoredResumes(resumes);

  return {
    data: {
      data: duplicated,
    },
  };
};

const RenameResumeById = async (id, newTitle, currentUserEmail) => {
  const resumes = getStoredResumes();
  const index = resumes.findIndex(
    (r) => r.documentId === id || r.resumeId === id || String(r.id) === String(id)
  );

  if (index === -1) throw new Error("Resume not found.");

  if (currentUserEmail && resumes[index].userEmail && resumes[index].userEmail !== currentUserEmail) {
    throw new Error("Unauthorized: You do not have permission to rename this resume.");
  }

  resumes[index] = normalizeResumeData({
    ...resumes[index],
    title: newTitle || "Untitled Resume",
    updatedAt: new Date().toISOString(),
  });

  saveStoredResumes(resumes);

  return {
    data: {
      data: resumes[index],
    },
  };
};

const DeleteResumeById = async (id, currentUserEmail) => {
  let resumes = getStoredResumes();
  const target = resumes.find(
    (r) => r.documentId === id || r.resumeId === id || String(r.id) === String(id)
  );

  if (target && currentUserEmail && target.userEmail && target.userEmail !== currentUserEmail) {
    throw new Error("Unauthorized: You do not have permission to delete this resume.");
  }

  resumes = resumes.filter(
    (r) => r.documentId !== id && r.resumeId !== id && String(r.id) !== String(id)
  );
  saveStoredResumes(resumes);

  return {
    data: {
      data: { id },
    },
  };
};

export default {
  CreateNewResume,
  GetUserResumes,
  UpdateResumeDetail,
  GetResumeById,
  DuplicateResumeById,
  RenameResumeById,
  DeleteResumeById,
};
