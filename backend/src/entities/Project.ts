import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("projects")
export class Project {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  title!: string;

  @Column({ length: 140, unique: true })
  slug!: string;

  @Column("text")
  description!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  repositoryUrl!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  liveUrl!: string | null;

  @Column({ default: false })
  isPublished!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}