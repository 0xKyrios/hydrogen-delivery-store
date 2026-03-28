import { describe, it, expect } from 'vitest';
import { animation } from './animation';

describe('Animation Tokens', () => {
  it('should have duration tokens', () => {
    expect(animation.duration.quick).toBe(250);
    expect(animation.duration.warm).toBe(250);
    expect(animation.duration.gentle).toBe(350);
  });

  it('should have stagger tokens', () => {
    expect(animation.stagger.cascade).toBe(100);
    expect(animation.stagger.organic).toBe(125);
  });

});
