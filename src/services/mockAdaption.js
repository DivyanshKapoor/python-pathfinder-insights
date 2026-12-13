/**
 * Keyword-only DEMO. No AI calls, real assessment, or private student data.
 * Confidence values are percentages (0–100), not probabilities.
 * Call from a browser event handler/effect, never during server rendering.
 */
const rules = [
  // Off-by-one errors (loops)
  { phrase: 'range(5) gives 5 numbers', misconception: 'off_by_one_start', confidence: 85, baseModelConfidence: 60 },
  { phrase: 'range(10) counts from 1 to 10', misconception: 'off_by_one_start', confidence: 82, baseModelConfidence: 58 },
  { phrase: 'for i in range(3): print(i) prints 1 2 3', misconception: 'off_by_one_start', confidence: 80, baseModelConfidence: 57 },
  { phrase: 'range(2, 10) gives 2 to 10 inclusive', misconception: 'range_params_inclusive', confidence: 85, baseModelConfidence: 60 },
  { phrase: 'range(0, 10, 2) gives 0,2,4,6,8,10', misconception: 'range_step_inclusive', confidence: 83, baseModelConfidence: 58 },
  { phrase: 'the loop runs 5 times so i will be 5 at the end', misconception: 'off_by_one_end', confidence: 78, baseModelConfidence: 55 },
  { phrase: 'while i < 5: i += 1 runs 4 times because it starts at 1', misconception: 'while_off_by_one', confidence: 80, baseModelConfidence: 56 },
  { phrase: 'reversed(range(5)) gives 5,4,3,2,1', misconception: 'reversed_range_inclusive', confidence: 82, baseModelConfidence: 57 },
  { phrase: 'range(-5, 5) gives -5 to 5', misconception: 'range_negative_inclusive', confidence: 79, baseModelConfidence: 55 },

  // Loop variable scope & modification (loops)
  { phrase: 'after loop i is accessible', misconception: 'loop_var_scope', confidence: 78, baseModelConfidence: 55 },
  { phrase: 'the loop variable i gets reset to 0 each iteration', misconception: 'loop_var_reinit', confidence: 80, baseModelConfidence: 56 },
  { phrase: 'modifying the loop variable inside the loop changes the iteration', misconception: 'loop_var_modification', confidence: 82, baseModelConfidence: 57 },
  { phrase: 'for i in [1,2,3]: i = 10 changes the list', misconception: 'loop_var_assignment', confidence: 81, baseModelConfidence: 56 },
  { phrase: 'the loop variable leaks in python 2 but not 3', misconception: 'loop_var_leak_python2', confidence: 75, baseModelConfidence: 50 },

  // Break / continue semantics (control_flow)
  { phrase: 'break only exits the if statement', misconception: 'break_scope', confidence: 80, baseModelConfidence: 55 },
  { phrase: 'continue skips the rest of the function', misconception: 'continue_scope', confidence: 75, baseModelConfidence: 50 },
  { phrase: 'break in nested loop exits all loops', misconception: 'break_nested_all', confidence: 83, baseModelConfidence: 58 },
  { phrase: 'continue in a for loop increments the counter', misconception: 'continue_increments', confidence: 77, baseModelConfidence: 52 },
  { phrase: 'break and continue work the same in while and for', misconception: 'break_continue_same', confidence: 76, baseModelConfidence: 51 },
  { phrase: 'break in list comprehension exits the comprehension', misconception: 'break_in_comp', confidence: 81, baseModelConfidence: 56 },

  // For/while else misconceptions (control_flow)
  { phrase: 'else on a for loop runs when the if condition is false', misconception: 'for_else_misconception', confidence: 88, baseModelConfidence: 62 },
  { phrase: 'for i in range(3): print(i) else: print(\'done\') runs else only if break', misconception: 'for_else_break', confidence: 85, baseModelConfidence: 59 },
  { phrase: 'the else clause executes after every iteration', misconception: 'else_every_iteration', confidence: 82, baseModelConfidence: 57 },
  { phrase: 'the else block on while runs when the condition becomes false', misconception: 'while_else_misconception', confidence: 80, baseModelConfidence: 55 },
  { phrase: 'while condition: ... else: ... runs else when condition is true', misconception: 'while_else_true', confidence: 78, baseModelConfidence: 54 },

  // Nested loops (nested_loops)
  { phrase: 'nested loops run in parallel', misconception: 'nested_loop_parallel', confidence: 90, baseModelConfidence: 58 },
  { phrase: 'zip stops at the longest list', misconception: 'zip_longest', confidence: 85, baseModelConfidence: 60 },
  { phrase: 'nested list comprehension [x for y in z for x in y] reads left to right', misconception: 'nested_comp_order', confidence: 83, baseModelConfidence: 57 },
  { phrase: 'for i in range(3): for j in range(3): print(i,j) prints 9 pairs', misconception: 'nested_loop_pairs', confidence: 79, baseModelConfidence: 54 },

  // Iteration mutation & advanced (loops/control_flow)
  { phrase: 'mutating a list while iterating over it is safe', misconception: 'list_mutation_iteration', confidence: 84, baseModelConfidence: 59 },
  { phrase: 'for i in range(len(lst)): lst.pop(i) works correctly', misconception: 'pop_during_iteration', confidence: 82, baseModelConfidence: 57 },
  { phrase: 'list iterator gets invalidated if list changes', misconception: 'iterator_invalidation', confidence: 81, baseModelConfidence: 56 },
  { phrase: 'enumerate starts counting from 1', misconception: 'enumerate_start', confidence: 80, baseModelConfidence: 55 },
  { phrase: 'for x in dict iterates over values', misconception: 'dict_iteration_values', confidence: 78, baseModelConfidence: 53 },
  { phrase: 'iterating over a set gives ordered results', misconception: 'set_ordered', confidence: 77, baseModelConfidence: 52 },

  // Infinite loops & edge cases (loops/control_flow)
  { phrase: 'while true break is an infinite loop', misconception: 'while_true_infinite', confidence: 78, baseModelConfidence: 53 },
  { phrase: 'a for loop with no iterations still runs once', misconception: 'empty_loop_runs_once', confidence: 82, baseModelConfidence: 57 },
  { phrase: 'for i in range(0): print(\'never runs\') prints once', misconception: 'empty_range_runs', confidence: 80, baseModelConfidence: 55 },

  // Other notable patterns
  { phrase: 'list comprehension [x for x in range(3)] creates a generator', misconception: 'list_comp_generator', confidence: 79, baseModelConfidence: 54 },
  { phrase: 'return inside a for loop inside a function only exits the loop', misconception: 'return_in_loop', confidence: 81, baseModelConfidence: 56 },
  { phrase: 'pass does nothing so the loop body is empty', misconception: 'pass_misconception', confidence: 76, baseModelConfidence: 51 },
  { phrase: 'for i, v in enumerate(lst): lst[i] = v * 2 modifies safely', misconception: 'enumerate_modify_safe', confidence: 78, baseModelConfidence: 53 },
  { phrase: 'for x in iter(int, 1): ... is an infinite loop', misconception: 'iter_sentinel', confidence: 77, baseModelConfidence: 52 },
  { phrase: 'the walrus operator := works in for loop conditions', misconception: 'walrus_in_for', confidence: 75, baseModelConfidence: 50 },
  { phrase: 'match case inside a loop breaks the loop', misconception: 'match_breaks_loop', confidence: 74, baseModelConfidence: 49 },
];

/** Get or create a demo identifier; this is never account authorization. */
export function getMockStudentId() {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem('student_id');
    if (stored && stored.trim()) return stored;
    const id = window.crypto.randomUUID();
    window.localStorage.setItem('student_id', id);
    return id;
  } catch {
    // Storage may be blocked. Keep the mock usable without persisting identity.
    return null;
  }
}

/**
 * First matching rule wins. Matching ignores case and repeated whitespace.
 * Unmatched explanations return no detected misconception and zero confidence.
 * Base-model confidence is illustrative, not measured or trained.
 * @param {string} explanation
 */
export function mockAdaption(explanation) {
  const studentId = getMockStudentId();
  const normalized = typeof explanation === 'string' ? explanation.toLowerCase().replace(/\s+/g, ' ').trim() : '';
  const rule = rules.find(candidate => normalized.includes(candidate.phrase));
  return {
    misconception: rule?.misconception ?? null,
    confidence: rule?.confidence ?? 0,
    adaptationSignal: {
      source: 'mock',
      studentId,
      message: rule
        ? 'Demo keyword match only; not a correctness assessment or live Adaption prediction.'
        : 'No mock keyword matched; this does not establish correctness.',
    },
    baseModelConfidence: rule?.baseModelConfidence ?? 0,
  };
}

export default mockAdaption;