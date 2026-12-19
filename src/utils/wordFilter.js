import fs from 'node:fs';
import path from 'node:path';

const DATA_PATH = path.resolve('data/automod-words.json');

let cache = null;

export function loadWordLists() {
  if (cache) return cache;
  const raw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  cache = raw;
  return raw;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function wildcardToRegex(pattern) {
  // Treat * as .* wildcard, escape the rest. For patterns containing spaces,
  // edge wildcards adjacent to word characters become word boundaries so that
  // e.g. the allowed word "*n g*" does not match "join girl".
  const hasSpace = /\s/.test(pattern.replace(/\*/g, ''));
  let result = '';
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch !== '*') {
      result += escapeRegex(ch);
      continue;
    }
    const neighbor = i === 0 ? pattern[i + 1] : pattern[i - 1];
    const boundary = hasSpace && neighbor && /\w/.test(neighbor);
    result += boundary ? '\\b' : '.*';
  }
  return result;
}

function compileWordPattern(pattern) {
  const trimmed = pattern.trim();
  if (!trimmed) return null;
  const hasWildcard = trimmed.includes('*');
  if (hasWildcard) {
    const source = wildcardToRegex(trimmed);
    return new RegExp(source, 'i');
  }
  // No wildcard: use word-boundary match when word-like, else substring.
  if (/^[a-z0-9\s'-]+$/i.test(trimmed)) {
    return new RegExp(`\\b${escapeRegex(trimmed)}\\b`, 'i');
  }
  return new RegExp(escapeRegex(trimmed), 'i');
}

function compileRegexPattern(pattern) {
  try {
    return new RegExp(pattern, 'i');
  } catch {
    return null;
  }
}

function matchesAny(text, patterns) {
  for (const p of patterns) {
    if (p && p.test(text)) return p;
  }
  return null;
}

function compileList(words = []) {
  return words.map(compileWordPattern).filter(Boolean);
}

function compileRegexList(words = []) {
  return words.map(compileRegexPattern).filter(Boolean);
}

export function buildFilter(config) {
  const lists = loadWordLists();
  const blocked = [];
  const allowed = [];

  const addGroup = (group, { useBlocked = true, useRegex = true, useAllowed = true } = {}) => {
    if (!group) return;
    if (useBlocked && group.blockedWords) blocked.push(...compileList(group.blockedWords));
    if (useRegex && group.regexPatterns) blocked.push(...compileRegexList(group.regexPatterns));
    if (useAllowed && group.allowedWords) allowed.push(...compileList(group.allowedWords));
  };

  if (config.scamNuker) addGroup(lists.scamNuker);
  if (config.hard) addGroup(lists.hardCustomWords);
  if (config.medium) addGroup(lists.mediumCustomWords);
  if (config.soft) addGroup(lists.softCustomWords);

  // Always include these scam/phishing blockers when scamNuker is enabled
  if (config.scamNuker) {
    addGroup(lists.discordNsfwScamBlockers, { useBlocked: false, useRegex: true, useAllowed: false });
    addGroup(lists.robloxPhishing, { useBlocked: false, useRegex: true, useAllowed: false });
    addGroup(lists.steamPhishing, { useBlocked: false, useRegex: true, useAllowed: false });
    addGroup(lists.mrBeastCasinoBlocker, { useBlocked: false, useRegex: true, useAllowed: false });
  }

  return { blocked, allowed };
}

export function checkMessageContent(content, filter) {
  if (!content) return null;
  const text = content;
  const normalized = content.normalize('NFKC');
  const blockedMatch = matchesAny(text, filter.blocked) || matchesAny(normalized, filter.blocked);
  if (!blockedMatch) return null;
  const allowedMatch = matchesAny(text, filter.allowed) || matchesAny(normalized, filter.allowed);
  if (allowedMatch) return null;
  return { matched: blockedMatch.source };
}
