

// const endpoints = {

//     login: 'api/auth/login',
//     register: 'api/auth/register',
//     sendEmailOtp: 'api/auth/send-email-otp',
//     verifyEmailOtp: "api/auth/verify-email-otp",
//     sendMobileOtp: "api/auth/send-mobile-otp",
//     verifyMobileOtp: "api/auth/verify-mobile-otp",
//     Syllabus: 'api/syllabus/upload',
//     uploadPQP: 'api/pqp/pqpupload',
//     uploadAnswer: 'api/answerkey/uploadbyAnswer',
//     uploadResult: 'api/result/Resultupload',
//     uploadCutoff: 'api/cutoff/upload',
//     createJobpost: 'jobpost/create',
//     adminCard: 'api/admit-card/generate-by-job?jobPostId=',

//     // 
//     createQuestionpapers:'api/question-paper/create?jobPostId=',
//     getCategories: "jobpost/categories",
//     examRelease: "examAssignment/assign?jobPostId=",


// }

// export default endpoints


const API_BASE = "http://103.168.19.113:8080/OTRAS-Demo";

const endpoints = { 
    // Auth
    login: `${API_BASE}/api/auth/login`,
    register: `${API_BASE}/api/auth/register`,
    sendEmailOtp: `${API_BASE}/api/auth/send-email-otp`,
    verifyEmailOtp: `${API_BASE}/api/auth/verify-email-otp`,
    sendMobileOtp: `${API_BASE}/api/auth/send-mobile-otp`,
    verifyMobileOtp: `${API_BASE}/api/auth/verify-mobile-otp`,

    // Syllabus / PQP / Answer / Result / Cutoff
    Syllabus: `${API_BASE}/api/syllabus/upload`,
    uploadPQP: `${API_BASE}/api/pqp/pqpupload`,
    uploadAnswer: `${API_BASE}/api/answerkey/uploadbyAnswer`,
    uploadResult: `${API_BASE}/api/result/Resultupload`,
    uploadCutoff: `${API_BASE}/api/cutoff/upload`,

    // Job Posts
    createJobpost: `${API_BASE}/api/jobpost/create`,
    adminCard: `${API_BASE}/api/admit-card/generate-by-job?jobPostId=`,

    // Question Papers & Exams
    createQuestionpapers: `${API_BASE}/api/question-paper/create?jobPostId=`,
    getCategories: `${API_BASE}/api/jobpost/categories`,
    examRelease: `${API_BASE}/api/examAssignment/assign?jobPostId=`,
};

export default endpoints;
