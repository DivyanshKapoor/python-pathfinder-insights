export const concepts = [
  { id: 'for', name: 'For loops', short: 'Loops', tag: 'THE FOUNDATIONS', description: 'One step at a time. Learn how to repeat actions with confidence.', icon: 'repeat', tone: 'mint' },
  { id: 'while', name: 'While loops', short: 'Conditionals', tag: 'THE DECISIONS', description: 'Understand the conditions that keep a loop going — or stop it.', icon: 'branch', tone: 'peach' },
  { id: 'nested', name: 'Nested loops', short: 'Nested loops', tag: 'THE NEXT LEVEL', description: 'Loops inside loops. Break down the tricky bits into simple steps.', icon: 'layers', tone: 'lavender' },
  { id: 'range', name: 'Range', short: 'Range', tag: 'THE DETAILS', description: 'Start, stop, step. Get a feel for the numbers in between.', icon: 'range', tone: 'pink' },
  { id: 'break', name: 'Break / continue', short: 'Break / continue', tag: 'THE SHORTCUTS', description: 'Know when to skip an iteration and when to leave a loop.', icon: 'branch', tone: 'peach' },
  { id: 'else', name: 'For-else', short: 'For-else', tag: 'THE FINISH LINE', description: 'Discover what really happens when a loop finishes.', icon: 'repeat', tone: 'mint' },
] as const;
export type ConceptId = typeof concepts[number]['id'];
export type Question = { code: string; output: string; explanation: string; pitfall: string };
export const questions: Record<ConceptId, Question[]> = {
  for: [
    { code: 'for i in range(1, 4):\n    print(i)\n\nprint("Done!")', output: '1\n2\n3\nDone!', explanation: 'range(1, 4) produces 1, 2, and 3. The loop prints each number. The final print is outside the loop, so “Done!” appears once after the loop finishes.', pitfall: 'The stop value is excluded. The loop never reaches 4.' },
    { code: 'total = 0\nfor n in [2, 4, 6]:\n    total += n\nprint(total)', output: '12', explanation: 'The loop adds 2, then 4, then 6 to total. The print is outside the loop and displays the final total, 12.', pitfall: 'Indentation decides whether print runs once or on every iteration.' },
  ],
  while: [
    { code: 'count = 0\nwhile count < 3:\n    print(count)\n    count += 1', output: '0\n1\n2', explanation: 'The condition is checked before every iteration. After printing 2, count becomes 3 and the condition is false, so the loop stops.', pitfall: 'Without count += 1, the condition would stay true forever.' },
    { code: 'n = 3\nwhile n > 0:\n    n -= 1\n    print(n)', output: '2\n1\n0', explanation: 'Each iteration decreases n before printing. When n becomes 0, it is printed, then the next condition check stops the loop.', pitfall: 'The order of the update and print changes the output.' },
  ],
  nested: [
    { code: 'for i in range(2):\n    for j in range(2):\n        print(i, j)', output: '0 0\n0 1\n1 0\n1 1', explanation: 'For each value of i, the entire inner loop runs. There are two outer iterations and two inner iterations per outer iteration, producing four lines.', pitfall: 'The inner loop starts over for every outer iteration.' },
    { code: 'for row in [1, 2]:\n    for letter in ["a", "b"]:\n        print(row, letter)', output: '1 a\n1 b\n2 a\n2 b', explanation: 'Both letters are printed for row 1, then both letters are printed for row 2.', pitfall: 'Nested loops pair every outer value with every inner value, not just matching positions.' },
  ],
  range: [
    { code: 'for n in range(2, 8, 2):\n    print(n)', output: '2\n4\n6', explanation: 'The range starts at 2 and advances by 2. It stops before 8, so it produces 2, 4, and 6.', pitfall: 'The stop value is always excluded, even with a step.' },
    { code: 'for n in range(3, 0, -1):\n    print(n)', output: '3\n2\n1', explanation: 'A negative step counts down. The range includes 3 but stops before 0.', pitfall: 'A descending range needs a negative step.' },
  ],
  break: [
    { code: 'for n in range(4):\n    if n == 2:\n        continue\n    print(n)', output: '0\n1\n3', explanation: 'continue skips the rest of the current iteration when n is 2. The loop then advances to 3 and prints it.', pitfall: 'continue skips one iteration; break exits the whole loop.' },
    { code: 'for n in range(5):\n    if n == 2:\n        break\n    print(n)', output: '0\n1', explanation: 'When n reaches 2, break exits the loop before print runs. No later values are visited.', pitfall: 'Nothing after break in that iteration runs.' },
  ],
  else: [
    { code: 'for n in range(2):\n    print(n)\nelse:\n    print("Finished")', output: '0\n1\nFinished', explanation: 'The loop completes without break, so the else block runs after printing 0 and 1.', pitfall: 'A loop’s else is about completing without break, not about an if condition.' },
    { code: 'for n in range(3):\n    if n == 1:\n        break\n    print(n)\nelse:\n    print("Finished")', output: '0', explanation: 'The loop prints 0, then breaks when n is 1. Because the loop exits with break, the else block does not run.', pitfall: 'break prevents the loop’s else block from running.' },
  ],
};
export function getConcept(id?: string) { return concepts.find(c => c.id === id) ?? concepts[0]; }
export function getQuestion(id: ConceptId, index: number): Question { return questions[id][index % questions[id].length] ?? questions[id][0]!; }
export function canSubmit(explanation: string): boolean { return explanation.trim().length >= 10; }
export function meta(title: string, description: string) { return { meta: [{ title: `${title} · Python Path` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} · Python Path` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }; }
export function buildPracticeRecord(userId: string, concept: ConceptId, index: number, explanation: string) {
  if (!userId || !canSubmit(explanation)) throw new Error('Sign in and add an explanation before saving.');
  return { user_id: userId, concept, question_index: index % questions[concept].length, explanation: explanation.trim() };
}
