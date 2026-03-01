import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { Category } from '../categories/entities/categories.entity';
import { CreatePostDto, UpdatePostDto } from './dto/post.dto';
import { User } from '../users/user.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postRepo: Repository<Post>,

    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
  ) {}

  async create(dto: CreatePostDto, user: User) {
    console.log('----- CREATE DEBUG START -----');
    console.log('DTO:', dto);
    console.log('USER:', user);
    const category = await this.categoryRepo.findOne({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    const post = this.postRepo.create({
      title: dto.title,
      content: dto.content,
      published: dto.published,
      category,
      author: { id: user.id } as User,
    });

    console.log('POST BEFORE SAVE:', post);
    console.log('----- CREATE DEBUG END -----');

    return this.postRepo.save(post);
  }

  async findAll() {
    return this.postRepo.find({
      relations: ['category', 'author'],
    });
  }

  async findOne(id: number) {
    const post = await this.postRepo.findOne({
      where: { id },
      relations: ['category', 'author'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async update(id: number, dto: UpdatePostDto, user: User) {
    const post = await this.postRepo.findOne({
      where: { id },
      relations: ['author', 'category'],
    });
    if (!post) throw new NotFoundException('Post not found');

    if (user.role !== 'admin' && post.author.id !== user.id) {
      throw new ForbiddenException('You can only modify your own posts');
    }

    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException('No update values provided');
    }

    if (dto.categoryId) {
      const category = await this.categoryRepo.findOne({
        where: { id: dto.categoryId },
      });
      if (!category) throw new NotFoundException('Category not found');
      post.category = category;
    }

    Object.assign(post, { ...dto, category: post.category });

    return this.postRepo.save(post);
  }

  async remove(id: number, user: User) {
    const post = await this.postRepo.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!post) throw new NotFoundException('Post not found');

    if (user.role !== 'admin' && post.author.id !== user.id) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    return this.postRepo.remove(post);
  }
}
