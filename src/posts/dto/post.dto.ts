export class CreatePostDto {
  title: string;
  content: string;
  categoryId: number;
  published: boolean;
}

export class UpdatePostDto {
  title?: string;
  content?: string;
  categoryId?: number;
  published?: boolean;
}
