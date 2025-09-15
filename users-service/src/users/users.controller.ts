import { Controller, Get, Param, ParseIntPipe, Put, Query, Body, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly service: UsersService) { }

    @Get()
    list(
        @Query('page') page = '1',
        @Query('limit') limit = '20',
    ) {
        return this.service.findAll(parseInt(page, 10), parseInt(limit, 10));
    }

    @Get(':id')
    get(@Param('id', ParseIntPipe) id: number) {
        return this.service.findOne(id);
    }

    @Put(':id')
    update(@Req() req: any, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
        return this.service.update(id, dto, req.user);
    }
}
