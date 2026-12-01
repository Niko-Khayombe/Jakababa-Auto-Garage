import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';

export class ChatTurnDto {
  @ApiProperty({ enum: ['user', 'assistant'] }) @IsIn(['user', 'assistant'])
  role: 'user' | 'assistant';

  @ApiProperty() @IsString() @MinLength(1) @MaxLength(1000)
  content: string;
}

export class ChatMessageDto {
  @ApiProperty({ type: [ChatTurnDto], description: 'Conversation so far (max 12 turns); the last turn must be from the user' })
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(12) @ValidateNested({ each: true }) @Type(() => ChatTurnDto)
  messages: ChatTurnDto[];
}
