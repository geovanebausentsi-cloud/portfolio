import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProjects1797363953998 implements MigrationInterface {
    name = 'CreateProjects1797363953998'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`projects\` (\`id\` int NOT NULL AUTO_INCREMENT, \`title\` varchar(120) NOT NULL, \`slug\` varchar(140) NOT NULL, \`description\` text NOT NULL, \`repositoryUrl\` varchar(255) NULL, \`liveUrl\` varchar(255) NULL, \`isPublished\` tinyint NOT NULL DEFAULT 0, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_96e045ab8b0271e5f5a91eae1e\` (\`slug\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_96e045ab8b0271e5f5a91eae1e\` ON \`projects\``);
        await queryRunner.query(`DROP TABLE \`projects\``);
    }

}
