import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MyapplicationsService } from './myapplications.service';
import { CreateMyapplicationDto } from './dto/create-myapplication.dto';
import { UpdateMyapplicationDto } from './dto/update-myapplication.dto';

@Controller('myapplications')
export class MyapplicationsController {
  constructor(private readonly myapplicationsService: MyapplicationsService) {}

  @Post()
  create(@Body() createMyapplicationDto: CreateMyapplicationDto) {
    return this.myapplicationsService.create(createMyapplicationDto);
  }

  @Get()
  findAll() {
    return this.myapplicationsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.myapplicationsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMyapplicationDto: UpdateMyapplicationDto) {
    return this.myapplicationsService.update(+id, updateMyapplicationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.myapplicationsService.remove(+id);
  }
}
