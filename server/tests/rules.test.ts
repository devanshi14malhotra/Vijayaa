import { describe, expect, it } from 'vitest';
import { detectLang, isRedFlag, lexiconSentiment, ruleReply } from '../src/ai/ruleEngine.js';
import { containsPersonalInfo, wordlistScreen } from '../src/services/moderation.js';

describe('rule engine', () => {
  it('detects Hindi script and Hinglish', () => {
    expect(detectLang('मुझे पेट में दर्द है')).toBe('hi');
    expect(detectLang('mujhe bahut dard ho raha hai')).toBe('hi');
    expect(detectLang('I have cramps')).toBe('en');
    expect(detectLang('I have cramps', 'hi')).toBe('hi');
  });

  it('matches intents across life stages', () => {
    expect(ruleReply('what is PCOS?').intent).toBe('pcos');
    expect(ruleReply('my daughter will get her first period soon').intent).toBe('first_period');
    expect(ruleReply('hot flashes at night').intent).toBe('hot_flash');
    expect(ruleReply('how can I help my wife during periods').intent).toBe('supporter');
    expect(ruleReply('where to get cheap sanitary pads').intent).toBe('hygiene');
    expect(ruleReply('is it ok to touch pickle').intent).toBe('myths');
  });

  it('replies in Hindi for Hindi questions', () => {
    const r = ruleReply('पीरियड में पेट दर्द बहुत होता है');
    expect(r.intent).toBe('cramps');
    expect(r.reply).toMatch(/[ऀ-ॿ]/);
  });

  it('escalates red-flag messages with helplines', () => {
    expect(isRedFlag('I want to end my life')).toBe(true);
    const r = ruleReply('bleeding after menopause, what to do');
    expect(r.urgent).toBe(true);
    expect(r.reply).toContain('14416');
  });

  it('has a safe fallback', () => {
    const r = ruleReply('xyzzy');
    expect(r.intent).toBe('fallback');
    expect(r.reply).toMatch(/not a doctor/i);
  });

  it('scores journal sentiment with the lexicon', () => {
    expect(lexiconSentiment('Feeling happy and calm today, grateful').label).toBe('positive');
    expect(lexiconSentiment('so tired and sad, cried all evening').label).toBe('low');
    expect(lexiconSentiment('आज बहुत उदास और परेशान हूँ').label).toBe('low');
  });
});

describe('moderation', () => {
  it('flags abuse and spam but allows frank health talk', () => {
    expect(wordlistScreen('you are a stupid bitch').flagged).toBe(true);
    expect(wordlistScreen('click here to earn money fast').flagged).toBe(true);
    expect(wordlistScreen('Is vaginal discharge after sex normal? My periods are heavy.').flagged).toBe(false);
  });

  it('detects phone numbers and emails in anonymous posts', () => {
    expect(containsPersonalInfo('call me on 9876543210')).toBe(true);
    expect(containsPersonalInfo('mail me at a.b@example.com')).toBe(true);
    expect(containsPersonalInfo('my cycle is 32 days long')).toBe(false);
  });
});
