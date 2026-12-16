export function generateQuestionBundle<T>(
  initialQuestionIds: T[],
  restAvailableQuestionIds: T[]
): T[] {
  const shuffle = (values: T[]) => {
    const result = [...values];

    for (let i = result.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      [result[i], result[randomIndex]] = [result[randomIndex], result[i]];
    }

    return result;
  };

  return [...shuffle(initialQuestionIds), ...shuffle(restAvailableQuestionIds)];
}
