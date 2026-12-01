import { ValidateBy, ValidationOptions } from 'class-validator';

export function IsImagePathOrUrl(options?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isImagePathOrUrl',
      validator: {
        validate: (value: unknown) => {
          if (typeof value !== 'string' || value.length === 0) return false;

          if (/^\/images\/[a-zA-Z0-9_./-]+$/.test(value)) {
            return !value.split('/').includes('..');
          }

          try {
            const url = new URL(value);
            return (
              (url.protocol === 'http:' || url.protocol === 'https:') &&
              !!url.hostname
            );
          } catch {
            return false;
          }
        },
        defaultMessage: () =>
          'imageUrl must be an /images/ path or a valid HTTP(S) URL',
      },
    },
    options,
  );
}
