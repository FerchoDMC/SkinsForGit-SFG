import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface TerminalExecResult {
  success: boolean;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  error?: string;
}

const ALLOWED_GIT_COMMANDS = ['status', 'log', 'branch', 'diff', 'show', 'remote', 'tag', 'version', 'help'];

export class TerminalService {
  /**
   * Validates if the raw command input is a safe, whitelisted Git command.
   */
  public validateCommand(rawInput: string): { valid: boolean; normalizedCommand?: string; error?: string } {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return { valid: false, error: 'Empty command' };
    }

    // Strip leading 'git ' if present
    let commandStr = trimmed;
    if (commandStr.toLowerCase().startsWith('git ')) {
      commandStr = commandStr.substring(4).trim();
    }

    const subCommand = commandStr.split(/\s+/)[0]?.toLowerCase();
    if (!subCommand || !ALLOWED_GIT_COMMANDS.includes(subCommand)) {
      return {
        valid: false,
        error: `Command 'git ${subCommand || ''}' is not in the security whitelist. Allowed commands: ${ALLOWED_GIT_COMMANDS.join(', ')}.`
      };
    }

    // Check for dangerous shell chaining or redirection operators
    const dangerousChars = [';', '&&', '||', '|', '`', '$(', '>', '<', '\n', '\r'];
    for (const char of dangerousChars) {
      if (commandStr.includes(char)) {
        return {
          valid: false,
          error: `Command contains forbidden operator '${char}'. Command chaining and pipe redirection are disabled for security.`
        };
      }
    }

    return { valid: true, normalizedCommand: `git ${commandStr}` };
  }

  /**
   * Executes a whitelisted command scoped strictly inside repoPath.
   */
  public async executeCommand(rawInput: string, repoPath: string): Promise<TerminalExecResult> {
    const validation = this.validateCommand(rawInput);
    if (!validation.valid || !validation.normalizedCommand) {
      return {
        success: false,
        command: rawInput,
        stdout: '',
        stderr: '',
        exitCode: 1,
        error: validation.error
      };
    }

    try {
      const { stdout, stderr } = await execAsync(validation.normalizedCommand, {
        cwd: repoPath,
        timeout: 15000,
        maxBuffer: 5 * 1024 * 1024
      });

      return {
        success: true,
        command: validation.normalizedCommand,
        stdout: stdout || '',
        stderr: stderr || '',
        exitCode: 0
      };
    } catch (err: unknown) {
      const execError = err as { stdout?: string; stderr?: string; code?: number; message?: string };
      return {
        success: false,
        command: validation.normalizedCommand,
        stdout: execError.stdout || '',
        stderr: execError.stderr || execError.message || String(err),
        exitCode: execError.code || 1,
        error: execError.message || 'Execution error'
      };
    }
  }
}
