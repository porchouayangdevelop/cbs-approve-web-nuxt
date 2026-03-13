export const capitalizeFirstLetter = (str: string) => {
  if (!str) return '';
  return str[0] ? str[0].toUpperCase() + str.slice(1) : '';
}


export default function lowercaseFirstLetter(input: string) {
  return input[0] ? input[0].toLowerCase() + input.slice(1) : '';
}