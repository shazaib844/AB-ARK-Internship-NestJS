import {
  Controller,
  Get,
  Post as HttpPost,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @HttpPost()
  create(
    @Body('title') title: string,
    @Body('content') content: string,
    @Body('categoryId') categoryId: number,
    @Body('published') published: boolean,
  ) {
    return this.postsService.create(title, content, categoryId, published);
  }

  @Get()
  findAll(
    @Query('published') published?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    return this.postsService.findAll(
      published !== undefined ? published === 'true' : undefined,
      categoryId ? parseInt(categoryId) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body('title') title?: string,
    @Body('content') content?: string,
    @Body('published') published?: boolean,
  ) {
    return this.postsService.update(id, title, content, published);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.remove(id);
  }
}
