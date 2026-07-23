import { get_encoding } from "tiktoken";

const encoderForGpt2 = get_encoding("gpt2");
const encodddArray = encoderForGpt2.encode("Hey, how are you doing?");
console.log(`Encoddddd: `, encodddArray);

const decodddArray = encoderForGpt2.decode(encodddArray);
console.log(`Decoddddd: `, new TextDecoder().decode(decodddArray));
