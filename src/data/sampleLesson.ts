import type { LessonData } from '../types/lesson';

export const masteringParabolasLesson: LessonData = {
  id: 'mastering-parabolas',
  title: 'Mastering Parabolas',
  steps: [
    {
      id: 'step-1-vertex-shift',
      type: 'mcq',
      prompt:
        'A parabola in vertex form is written as: $$y = (x - h)^2 + k$$ Compared to the base parabola $y = x^2$, how does the graph of $y = (x - 3)^2 + 2$ shift?',
      hint: 'Find the value of $x$ that makes $(x - 3)$ equal to $0$. That gives the new horizontal position $h$ of the vertex.',
      explanation:
        'Setting $x - 3 = 0$ gives $h = 3$, shifting the parabola $3$ units to the right. Adding $k = 2$ lifts every point $2$ units up, moving the vertex from $(0, 0)$ to $(3, 2)$.',
      config: {
        options: [
          '3 units left and 2 units up',
          '3 units right and 2 units up',
          '3 units right and 2 units down',
          '2 units right and 3 units up',
        ],
        correctIndex: 1,
      },
    },
    {
      id: 'step-2-drag-vertex',
      type: 'interactive_graph',
      prompt:
        'Drag the blue vertex point so that the parabola matches the equation: $$y = (x - 2)^2 - 1$$',
      hint: 'Match $y = (x - 2)^2 - 1$ against vertex form $y = (x - h)^2 + k$. Here $h = 2$ and $k = -1$, so place the vertex at $(2, -1)$.',
      explanation:
        'Great precision! With the vertex at $(2, -1)$, we have $h = 2$ and $k = -1$, producing $y = (x - 2)^2 - 1$. Notice how the parabola now dips below the $x$-axis and crosses it at two clean points.',
      config: {
        targetPoint: [2, -1],
        initialPoint: [-1, 2],
        tolerance: 0.35,
        functionType: 'quadratic',
      },
    },
    {
      id: 'step-3-solve-root',
      type: 'math_input',
      prompt:
        'Now find the **larger** root ($x$-intercept) of that same parabola by solving: $$(x - 2)^2 - 1 = 0$$',
      hint: 'Add $1$ to both sides to get $(x - 2)^2 = 1$, then take the square root of both sides: $x - 2 = \\pm 1$. Choose the larger value of $x$.',
      explanation:
        'From $(x - 2)^2 = 1$, we obtain $x - 2 = 1$ or $x - 2 = -1$, giving roots at $x = 3$ and $x = 1$. The larger root is $x = 3$.',
      config: {
        placeholder: 'Enter x (e.g. 3 or 2 + \\sqrt{1})',
        solutionLatex: '3',
      },
    },
    {
      id: 'step-4-minimum-value',
      type: 'mcq',
      prompt:
        'Our parabola $y = (x - 2)^2 - 1$ crosses the $x$-axis at $x = 1$ and $x = 3$. What is the **minimum value** of $y$ along this entire curve?',
      hint: 'Remember that any real square satisfies $(x - 2)^2 \\ge 0$. What is the smallest value $(x - 2)^2 - 1$ can possibly take?',
      explanation:
        'Because $(x - 2)^2 \\ge 0$ for all real $x$, the smallest output is $0 - 1 = -1$. That minimum $y = -1$ occurs at the vertex $x = 2$, directly halfway between the two roots $x = 1$ and $x = 3$.',
      config: {
        options: [
          '$y = 0$, at both $x$-intercepts',
          '$y = 1$, at the smaller root $x = 1$',
          '$y = -1$, at the vertex $x = 2$',
          '$y = -2$, halfway to the $y$-intercept',
        ],
        correctIndex: 2,
      },
    },
  ],
};
