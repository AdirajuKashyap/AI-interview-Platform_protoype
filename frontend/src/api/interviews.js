import client from './client';

export const getInterviews = async () => {
    const response = await client.get('/api/interviews/');
    return response.data;
};

export const createInterview = async (interviewData) => {
    
    const transformedData = {
        job_role: interviewData.role,
        difficulty: interviewData.difficulty,
        num_questions: interviewData.num_questions
    };
    const response = await client.post('/api/interviews/', transformedData);
    return response.data;
};

export const getInterviewCandidates = async (interviewId) => {
    const response = await client.get(`/api/interviews/${interviewId}/candidates`);
    return response.data;
};

export const inviteCandidate = async (interviewId, email) => {
    const response = await client.post(`/api/interviews/${interviewId}/invite`, { email });
    return response.data;
};

export const getStats = async () => {
    const response = await client.get('/api/interviews/stats');
    return response.data;
};

export const getAllCandidates = async () => {
    const response = await client.get('/api/interviews/all-candidates');
    return response.data;
};

export const deleteInterview = async (interviewId) => {
    const response = await client.delete(`/api/interviews/${interviewId}`);
    return response.data;
};

export const getCandidateResults = async (candidateId) => {
    const response = await client.get(`/api/interviews/candidates/${candidateId}/results`);
    return response.data;
};
