import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "sk-placeholder-key"
});

export interface JobMatchResult {
  matchScore: number;
  matchReasons: string[];
  skillsMatch: string[];
  skillsGap: string[];
  recommendations: string[];
}

export interface SkillExtractionResult {
  skills: string[];
  confidence: number;
  categories: {
    technical: string[];
    soft: string[];
    domain: string[];
  };
}

export interface JobRecommendation {
  jobId: string;
  score: number;
  reasons: string[];
}

export class AIService {
  async matchJobToCandidate(
    jobDescription: string, 
    jobSkills: string[], 
    candidateSkills: string[], 
    candidateBio: string
  ): Promise<JobMatchResult> {
    try {
      const prompt = `Analyze how well this candidate matches the job requirements and provide a detailed scoring:

Job Description: ${jobDescription}
Required Skills: ${jobSkills.join(', ')}
Candidate Skills: ${candidateSkills.join(', ')}
Candidate Bio: ${candidateBio}

Provide a detailed analysis in JSON format with:
- matchScore (0-100)
- matchReasons (array of specific reasons for the score)
- skillsMatch (skills that match between job and candidate)
- skillsGap (required skills the candidate lacks)
- recommendations (specific advice for the candidate)`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert HR consultant specializing in job matching and candidate assessment. Provide detailed, actionable insights."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        matchScore: Math.max(0, Math.min(100, result.matchScore || 0)),
        matchReasons: result.matchReasons || [],
        skillsMatch: result.skillsMatch || [],
        skillsGap: result.skillsGap || [],
        recommendations: result.recommendations || [],
      };
    } catch (error) {
      console.error("Error in job matching:", error);
      throw new Error("Failed to analyze job match");
    }
  }

  async extractSkillsFromText(text: string): Promise<SkillExtractionResult> {
    try {
      const prompt = `Extract and categorize professional skills from the following text (resume, bio, or job description):

Text: ${text}

Analyze and return JSON with:
- skills (all identified skills as array)
- confidence (0-1 confidence score)
- categories object with:
  - technical (programming languages, tools, frameworks)
  - soft (communication, leadership, etc.)
  - domain (industry-specific knowledge)

Only include legitimate professional skills, not generic words.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert at identifying and categorizing professional skills from text. Be precise and relevant."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        skills: result.skills || [],
        confidence: Math.max(0, Math.min(1, result.confidence || 0)),
        categories: {
          technical: result.categories?.technical || [],
          soft: result.categories?.soft || [],
          domain: result.categories?.domain || [],
        },
      };
    } catch (error) {
      console.error("Error in skill extraction:", error);
      throw new Error("Failed to extract skills from text");
    }
  }

  async generateJobRecommendations(
    candidateSkills: string[],
    candidateBio: string,
    availableJobs: Array<{ id: string; title: string; description: string; skills: string[] }>
  ): Promise<JobRecommendation[]> {
    try {
      const prompt = `Given this candidate profile, rank and score the following job opportunities:

Candidate Skills: ${candidateSkills.join(', ')}
Candidate Bio: ${candidateBio}

Available Jobs:
${availableJobs.map(job => `
ID: ${job.id}
Title: ${job.title}
Description: ${job.description}
Required Skills: ${job.skills.join(', ')}
`).join('\n')}

Return JSON array of recommendations with:
- jobId
- score (0-100)
- reasons (array of specific match reasons)

Order by score (highest first). Only include jobs with score > 20.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert career advisor. Provide thoughtful job recommendations with clear reasoning."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      return (result.recommendations || []).map((rec: any) => ({
        jobId: rec.jobId,
        score: Math.max(0, Math.min(100, rec.score || 0)),
        reasons: rec.reasons || [],
      }));
    } catch (error) {
      console.error("Error in job recommendations:", error);
      throw new Error("Failed to generate job recommendations");
    }
  }

  async enhanceJobDescription(title: string, description: string, skills: string[]): Promise<string> {
    try {
      const prompt = `Improve this job posting to be more attractive and comprehensive:

Title: ${title}
Description: ${description}
Skills: ${skills.join(', ')}

Return an enhanced, professional job description that includes:
- Clear role overview
- Key responsibilities
- Required qualifications
- Preferred qualifications
- Company culture fit
- Growth opportunities

Keep it concise but compelling.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert recruiter who writes compelling job descriptions that attract top talent."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.4,
      });

      return response.choices[0].message.content || description;
    } catch (error) {
      console.error("Error enhancing job description:", error);
      return description; // Return original if enhancement fails
    }
  }
}

export const aiService = new AIService();
