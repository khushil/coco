import { describe, it, expect } from '@jest/globals';
import { PatternValidator } from '../PatternValidator';
import { MAX_PATTERN_LENGTH, MAX_COMPLEXITY_SCORE } from '../../config/constants';

describe('PatternValidator', () => {
  let validator: PatternValidator;

  beforeEach(() => {
    validator = new PatternValidator();
  });

  describe('validate', () => {
    it('should accept valid simple patterns', () => {
      const validPatterns = [
        's("bd ~ sd ~")',
        'note("c2 e2 g2")',
        's("bd").bank("RolandTR808")',
        'note("<am7 fmaj7>").voicing().s("piano")',
      ];

      validPatterns.forEach((pattern) => {
        const result = validator.validate(pattern);
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });
    });

    it('should reject empty patterns', () => {
      const result = validator.validate('');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Pattern cannot be empty');
    });

    it('should reject patterns with only whitespace', () => {
      const result = validator.validate('   \n\t  ');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Pattern cannot be empty');
    });

    it('should reject patterns exceeding MAX_PATTERN_LENGTH', () => {
      const longPattern = 'a'.repeat(MAX_PATTERN_LENGTH + 1);
      const result = validator.validate(longPattern);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        `Pattern exceeds maximum length of ${MAX_PATTERN_LENGTH} characters`
      );
    });

    it('should accept patterns at exactly MAX_PATTERN_LENGTH', () => {
      const maxPattern = 's("bd")' + ' '.repeat(MAX_PATTERN_LENGTH - 7);
      const result = validator.validate(maxPattern);

      // May fail for other reasons, but shouldn't fail length check
      const hasLengthError = result.errors.some((e) => e.includes('maximum length'));
      expect(hasLengthError).toBe(false);
    });

    it('should detect unbalanced parentheses', () => {
      const invalidPatterns = [
        's("bd"',        // Missing closing paren
        's"bd")',        // Missing opening paren
        's(("bd")',      // Extra opening paren
        's("bd"))',      // Extra closing paren
      ];

      invalidPatterns.forEach((pattern) => {
        const result = validator.validate(pattern);
        expect(result.isValid).toBe(false);
        expect(result.errors.some((e) => e.includes('parentheses'))).toBe(true);
      });
    });

    it('should detect unbalanced quotes', () => {
      const invalidPatterns = [
        's("bd)',        // Missing closing quote
        's(bd")',        // Missing opening quote
        's(""bd")',      // Extra quotes
      ];

      invalidPatterns.forEach((pattern) => {
        const result = validator.validate(pattern);
        expect(result.isValid).toBe(false);
        expect(result.errors.some((e) => e.includes('quote'))).toBe(true);
      });
    });

    it('should detect unbalanced brackets', () => {
      const invalidPatterns = [
        'note("[c2 d2")',    // Missing closing bracket
        'note("c2 d2]")',    // Missing opening bracket
        'note("[[c2]")',     // Extra opening bracket
        'note("[c2]]")',     // Extra closing bracket
      ];

      invalidPatterns.forEach((pattern) => {
        const result = validator.validate(pattern);
        expect(result.isValid).toBe(false);
        expect(result.errors.some((e) => e.includes('bracket'))).toBe(true);
      });
    });

    it('should reject patterns with potential code injection', () => {
      const dangerousPatterns = [
        's("bd").eval("malicious code")',
        'note("c2"); deleteDatabase()',
        's("bd").__proto__.hack = true',
        'Function("alert(1)")()',
        'process.exit()',
      ];

      dangerousPatterns.forEach((pattern) => {
        const result = validator.validate(pattern);
        expect(result.isValid).toBe(false);
        expect(result.errors.some((e) => e.toLowerCase().includes('unsafe'))).toBe(true);
      });
    });

    it('should accept valid Strudel method chains', () => {
      const validChains = [
        's("bd ~ sd ~").bank("RolandTR808").gain(0.8)',
        'note("c2 e2 g2").s("sawtooth").lpf(800).room(0.5)',
        'note("<am7 fmaj7>").voicing().s("piano").delay(0.25)',
      ];

      validChains.forEach((pattern) => {
        const result = validator.validate(pattern);
        expect(result.isValid).toBe(true);
      });
    });

    it('should calculate complexity score', () => {
      const simplePattern = 's("bd")';
      const complexPattern = 's("bd hh sd hh bd hh sd hh").bank("RolandTR808").gain(0.8).room(0.5).delay(0.25)';

      const simpleResult = validator.validate(simplePattern);
      const complexResult = validator.validate(complexPattern);

      expect(simpleResult.complexity).toBeDefined();
      expect(complexResult.complexity).toBeDefined();
      expect(complexResult.complexity!).toBeGreaterThan(simpleResult.complexity!);
    });

    it('should reject patterns exceeding MAX_COMPLEXITY_SCORE', () => {
      // Create an extremely complex pattern
      const elements = Array(100).fill('bd hh sd hh').join(' ');
      const methods = Array(20).fill('.gain(0.5).room(0.5).delay(0.25)').join('');
      const complexPattern = `s("${elements}")${methods}`;

      const result = validator.validate(complexPattern);

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes('complexity'))).toBe(true);
    });

    it('should accept patterns at reasonable complexity', () => {
      const reasonablePattern = 's("bd hh sd hh bd hh sd hh").bank("RolandTR808").gain(0.8)';
      const result = validator.validate(reasonablePattern);

      expect(result.isValid).toBe(true);
      expect(result.complexity).toBeLessThanOrEqual(MAX_COMPLEXITY_SCORE);
    });
  });

  describe('validateTrackPattern', () => {
    it('should validate drums patterns', () => {
      const validDrumsPatterns = [
        's("bd ~ sd ~")',
        's("bd hh sd hh").bank("RolandTR808")',
        's("bd*2 sd cp hh*4")',
      ];

      validDrumsPatterns.forEach((pattern) => {
        const result = validator.validateTrackPattern('drums', pattern);
        expect(result.isValid).toBe(true);
      });
    });

    it('should validate bass patterns', () => {
      const validBassPatterns = [
        'note("c2 e2 g2")',
        'note("c2 ~ f2 g2").s("sawtooth")',
        'note("[c2 e2] f2").lpf(600)',
      ];

      validBassPatterns.forEach((pattern) => {
        const result = validator.validateTrackPattern('bass', pattern);
        expect(result.isValid).toBe(true);
      });
    });

    it('should validate chords patterns', () => {
      const validChordsPatterns = [
        'note("am7")',
        'note("<am7 fmaj7>").voicing()',
        'note("Cm7 Fm7 Bb7 Ebmaj7").s("piano")',
      ];

      validChordsPatterns.forEach((pattern) => {
        const result = validator.validateTrackPattern('chords', pattern);
        expect(result.isValid).toBe(true);
      });
    });

    it('should warn if drums pattern uses note() instead of s()', () => {
      const pattern = 'note("c2")';
      const result = validator.validateTrackPattern('drums', pattern);

      expect(result.warnings).toBeDefined();
      expect(result.warnings?.some((w) => w.includes('drums') && w.includes('s()'))).toBe(true);
    });

    it('should warn if bass pattern has very high notes', () => {
      const pattern = 'note("c5 e5 g5")'; // Too high for bass
      const result = validator.validateTrackPattern('bass', pattern);

      expect(result.warnings).toBeDefined();
      expect(result.warnings?.some((w) => w.includes('bass') && w.includes('range'))).toBe(true);
    });
  });

  describe('calculateComplexity', () => {
    it('should return 0 for empty pattern', () => {
      const score = validator.calculateComplexity('');
      expect(score).toBe(0);
    });

    it('should score based on pattern length', () => {
      const shortPattern = 's("bd")';
      const longPattern = 's("bd hh sd hh bd hh sd hh bd hh sd hh")';

      const shortScore = validator.calculateComplexity(shortPattern);
      const longScore = validator.calculateComplexity(longPattern);

      expect(longScore).toBeGreaterThan(shortScore);
    });

    it('should score based on number of method calls', () => {
      const fewMethods = 's("bd")';
      const manyMethods = 's("bd").bank("RolandTR808").gain(0.8).room(0.5).delay(0.25).lpf(800)';

      const fewScore = validator.calculateComplexity(fewMethods);
      const manyScore = validator.calculateComplexity(manyMethods);

      expect(manyScore).toBeGreaterThan(fewScore);
    });

    it('should score based on nesting depth', () => {
      const flatPattern = 's("bd hh sd hh")';
      const nestedPattern = 's("[bd [hh hh]] [sd [hh hh]]")';

      const flatScore = validator.calculateComplexity(flatPattern);
      const nestedScore = validator.calculateComplexity(nestedPattern);

      expect(nestedScore).toBeGreaterThan(flatScore);
    });

    it('should score based on special operators', () => {
      const simplePattern = 's("bd sd")';
      const operatorPattern = 's("bd*2 sd/2 <hh cp>")';

      const simpleScore = validator.calculateComplexity(simplePattern);
      const operatorScore = validator.calculateComplexity(operatorPattern);

      expect(operatorScore).toBeGreaterThan(simpleScore);
    });

    it('should return score within 0-100 range', () => {
      const patterns = [
        's("bd")',
        's("bd hh sd hh").bank("RolandTR808")',
        's("[bd [hh hh]] [sd [hh hh]]").gain(0.8).room(0.5).delay(0.25)',
      ];

      patterns.forEach((pattern) => {
        const score = validator.calculateComplexity(pattern);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('sanitize', () => {
    it('should remove dangerous eval calls', () => {
      const pattern = 's("bd").eval("malicious")';
      const sanitized = validator.sanitize(pattern);
      expect(sanitized).not.toContain('eval');
    });

    it('should remove prototype manipulation', () => {
      const pattern = 's("bd").__proto__.hack = true';
      const sanitized = validator.sanitize(pattern);
      expect(sanitized).not.toContain('__proto__');
    });

    it('should remove Function constructor calls', () => {
      const pattern = 'Function("alert(1)")()';
      const sanitized = validator.sanitize(pattern);
      expect(sanitized).not.toContain('Function');
    });

    it('should preserve valid Strudel code', () => {
      const pattern = 's("bd ~ sd ~").bank("RolandTR808").gain(0.8)';
      const sanitized = validator.sanitize(pattern);
      expect(sanitized).toBe(pattern);
    });

    it('should trim whitespace', () => {
      const pattern = '  s("bd")  \n';
      const sanitized = validator.sanitize(pattern);
      expect(sanitized).toBe('s("bd")');
    });
  });

  describe('getValidationSummary', () => {
    it('should provide summary for valid pattern', () => {
      const result = validator.validate('s("bd ~ sd ~")');
      const summary = validator.getValidationSummary(result);

      expect(summary).toContain('Valid');
      expect(summary).toContain('complexity');
    });

    it('should provide summary for invalid pattern', () => {
      const result = validator.validate('s("bd"');
      const summary = validator.getValidationSummary(result);

      expect(summary).toContain('Invalid');
      expect(summary).toContain('error');
    });

    it('should include warnings in summary', () => {
      const result = validator.validateTrackPattern('drums', 'note("c2")');
      const summary = validator.getValidationSummary(result);

      if (result.warnings && result.warnings.length > 0) {
        expect(summary).toContain('warning');
      }
    });
  });
});
