import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { Category } from '../categories/entities/categories.entity';
import { FindOptionsWhere } from 'typeorm';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postRepo: Repository<Post>,

    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
  ) {}

  async create(
    title: string,
    content: string,
    categoryId: number,
    published: boolean,
  ) {
    const category = await this.categoryRepo.findOne({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const post = this.postRepo.create({
      title,
      content,
      published,
      category,
    });

    return this.postRepo.save(post);
  }

  async findAll(published?: boolean, categoryId?: number) {
    const where: FindOptionsWhere<Post> = {};

    if (published !== undefined) {
      where.published = published;
    }

    if (categoryId) {
      where.category = { id: categoryId };
    }

    return this.postRepo.find({ where });
  }

  async findOne(id: number) {
    const post = await this.postRepo.findOne({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async update(
    id: number,
    title?: string,
    content?: string,
    published?: boolean,
  ) {
    const post = await this.findOne(id);

    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (published !== undefined) post.published = published;

    return this.postRepo.save(post);
  }

  async remove(id: number) {
    const post = await this.findOne(id);
    return this.postRepo.remove(post);
  }
}
