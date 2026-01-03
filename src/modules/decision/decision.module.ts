import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Decision } from '../../entities/decision.entity';
import { DecisionService } from './decision.service';
import { DecisionController } from './decision.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Decision])],
  controllers: [DecisionController],
  providers: [DecisionService],
  exports: [DecisionService],
})
export class DecisionModule {}

