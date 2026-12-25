export function copyFeedback(button: Pick<HTMLButtonElement, 'textContent'>) {
  let reset: ReturnType<typeof setTimeout>;
  return (label: string) => {
    button.textContent = label;
    clearTimeout(reset);
    reset = setTimeout(() => (button.textContent = 'Copy'), 1800);
  };
}
