import { Injectable } from '@nestjs/common';
import { CreateMyapplicationDto } from './dto/create-myapplication.dto';
import { UpdateMyapplicationDto } from './dto/update-myapplication.dto';

@Injectable()
export class MyapplicationsService {
  create(createMyapplicationDto: CreateMyapplicationDto) {
    return 'This action adds a new myapplication';
  }

  findAll() {
    return `This action returns all myapplications`;
  }

  findOne(id: number) {
    return `This action returns a #${id} myapplication`;
  }

  update(id: number, updateMyapplicationDto: UpdateMyapplicationDto) {
    return `This action updates a #${id} myapplication`;
  }

  remove(id: number) {
    return `This action removes a #${id} myapplication`;
  }
}
