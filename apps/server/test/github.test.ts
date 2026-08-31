import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildServer } from '../src/server.js';
import { ProfileAnalyzerService } from '../src/services/github/profileAnalyzer.service.js';

describe('GitHub Profile Adapter & Analyzer Service', () => {
  let app: FastifyInstance;
  const analyzerService = new ProfileAnalyzerService();

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = await buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('builds a structured DeveloperProfileModel from mock profile and repos', () => {
    const mockProfile = {
      login: 'FerchoDMC',
      id: 12345,
      avatar_url: 'https://github.com/FerchoDMC.png',
      html_url: 'https://github.com/FerchoDMC',
      name: 'Fercho',
      company: 'Tech Corp',
      blog: 'https://fercho.dev',
      location: 'Ecuador',
      email: 'fercho@test.com',
      bio: 'Software Developer & AI enthusiast',
      public_repos: 20,
      followers: 150,
      following: 30,
      created_at: '2020-01-01T00:00:00Z'
    };

    const mockRepos = [
      {
        id: 1,
        name: 'JARVIS-AI',
        full_name: 'FerchoDMC/JARVIS-AI',
        description: 'Personal AI assistant system',
        html_url: 'https://github.com/FerchoDMC/JARVIS-AI',
        stargazers_count: 50,
        forks_count: 10,
        language: 'TypeScript',
        topics: ['ai', 'typescript', 'fastify'],
        fork: false,
        updated_at: new Date().toISOString()
      },
      {
        id: 2,
        name: 'LojaGo-Mobile',
        full_name: 'FerchoDMC/LojaGo-Mobile',
        description: 'Transit mobile application',
        html_url: 'https://github.com/FerchoDMC/LojaGo-Mobile',
        stargazers_count: 30,
        forks_count: 5,
        language: 'Dart',
        topics: ['flutter', 'mobile', 'dart'],
        fork: false,
        updated_at: new Date().toISOString()
      }
    ];

    const result = analyzerService.buildProfileModel(mockProfile, mockRepos);

    expect(result.identity.username).toBe('FerchoDMC');
    expect(result.identity.name).toBe('Fercho');
    expect(result.featuredProjects.length).toBe(2);
    expect(result.featuredProjects[0]!.name).toBe('JARVIS-AI');
    expect(result.stats.mainLanguage).toBeDefined();
    expect(result.skills).toContain('Fastify');
    expect(result.skills).toContain('Flutter');
  });

  it('rejects invalid username formats via endpoint', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/github/profile/invalid_user%20name!'
    });

    expect(response.statusCode).toBe(400);
  });
});
