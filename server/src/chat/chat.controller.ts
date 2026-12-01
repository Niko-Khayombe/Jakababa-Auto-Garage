import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ChatMessageDto } from './dto';
import { ChatService } from './chat.service';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get('config') config() { return this.chat.config(); }

  @Post('message')
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  message(@Body() dto: ChatMessageDto) { return this.chat.reply(dto.messages); }
}
