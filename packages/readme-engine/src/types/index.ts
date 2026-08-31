export type ReadmeBlockType =
  | 'header'
  | 'hero'
  | 'badges'
  | 'about'
  | 'features'
  | 'tech_stack'
  | 'projects'
  | 'languages'
  | 'stats'
  | 'architecture'
  | 'installation'
  | 'usage'
  | 'configuration'
  | 'screenshots'
  | 'roadmap'
  | 'contributors'
  | 'license'
  | 'footer';

export interface ReadmeBlock {
  id: string;
  type: ReadmeBlockType;
  title: string;
  enabled: boolean;
  content: Record<string, unknown>;
}

export interface ReadmeDocument {
  title: string;
  type: 'profile' | 'repository';
  blocks: ReadmeBlock[];
  theme?: string;
}
