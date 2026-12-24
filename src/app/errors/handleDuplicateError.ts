import type { TErrorSources, TGenericErrorResponse } from '../interface/error';

type TDuplicateKeyError = {
  code?: number;
  message?: string;
  keyValue?: Record<string, unknown>;
};

const handleDuplicateError = (err: TDuplicateKeyError): TGenericErrorResponse => {
  let path: string | number = '';
  let extractedMessage = 'Duplicate value';

  if (err.keyValue && Object.keys(err.keyValue).length > 0) {
    const [key, value] = Object.entries(err.keyValue)[0] ?? ['', ''];
    path = key;
    extractedMessage = `${String(value)} already exists`;
  } else if (err.message) {
    const match = err.message.match(/"([^"]*)"/);
    if (match?.[1]) {
      extractedMessage = `${match[1]} already exists`;
    }
  }

  const errorSources: TErrorSources = [
    {
      path,
      message: extractedMessage,
    },
  ];

  const statusCode = 400;

  return {
    statusCode,
    message: 'Duplicate entry',
    errorSources,
  };
};

export default handleDuplicateError;
