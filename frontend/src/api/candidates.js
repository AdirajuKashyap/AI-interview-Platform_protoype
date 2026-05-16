import client from './client';

export const verifyInvitation = async (token) => {
    const response = await client.get(`/api/candidates/verify-invite/${token}`);
    return response.data;
};

export const getMyInvitations = async () => {
    const response = await client.get('/api/candidates/me');
    return response.data;
};

export const registerCandidate = async (formData) => {
    
    const response = await client.post('/api/candidates/register', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const startInterview = async (candidateId) => {
    const response = await client.post(`/api/candidates/${candidateId}/start`);
    return response.data;
};

export const getInterviewQuestions = async (candidateId) => {
    const response = await client.get(`/api/candidates/${candidateId}/questions`);
    return response.data;
};

export const submitResponse = async (candidateId, formData) => {
    
    const response = await client.post(`/api/candidates/${candidateId}/answer`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const completeInterview = async (candidateId) => {
    const response = await client.post(`/api/candidates/${candidateId}/complete`);
    return response.data;
};

export const sendInvitation = async (candidateId) => {
    const response = await client.post(`/api/candidates/send-invite/${candidateId}`);
    return response.data;
};
