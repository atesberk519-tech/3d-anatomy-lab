import { handleAITeacherRequest } from '../src/server/aiTeacherHandler';
import type {
  AITeacherRequestBody,
  MinimalIncomingMessage,
  MinimalServerResponse,
} from '../src/server/aiTeacherHandler';

export default async function handler(
  req: MinimalIncomingMessage & { body?: AITeacherRequestBody },
  res: MinimalServerResponse,
): Promise<void> {
  const preParsed =
    req.body && typeof req.body === 'object' ? req.body : undefined;
  await handleAITeacherRequest(req, res, preParsed);
}
