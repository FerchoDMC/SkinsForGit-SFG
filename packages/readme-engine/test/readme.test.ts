import { describe, it, expect } from 'vitest';
import { ReadmeDocument } from '../src/types/index.js';

describe('@sfg/readme-engine', () => {
  it('instantiates a valid ReadmeDocument object', () => {
    const doc: ReadmeDocument = {
      title: 'My Project',
      type: 'repository',
      blocks: [
        {
          id: '1',
          type: 'header',
          title: 'Header Block',
          enabled: true,
          content: { subtitle: 'Awesome project' }
        }
      ]
    };
    expect(doc.title).toBe('My Project');
    expect(doc.blocks).toHaveLength(1);
  });
});
