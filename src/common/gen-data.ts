import { fakerZH_CN as faker } from '@faker-js/faker';
import type { Sex } from './type';

function generateRandomDate(): string {
  const year = Math.floor(Math.random() * (2024 - 1900 + 1)) + 1900; // 年份从1900到2024
  const month = Math.floor(Math.random() * 12) + 1; // 月份1到12
  const day = Math.floor(Math.random() * 28) + 1; // 简化为1-28，不考虑每个月具体天数
  return `${year}${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`; // YYYYMMDD
}

function generateAreaCode(): string {
  // 这里应该使用真实的行政区划代码列表，以下仅为示例
  const provinceCodes = ['110000','310000','440100','440300','120000','500000','330100','320100','420100','510100','610100','430100','370200','210200','330200','320500','350200','320200','360100','410100'];
  const randomIndex = Math.floor(Math.random() * provinceCodes.length);
  return provinceCodes[randomIndex];
}

function generateSequenceCode(sex: Sex): string {
  return sex == 'F' ? faker.helpers.fromRegExp('[0-9]{2}[02468]') : faker.helpers.fromRegExp('[0-9]{2}[13579]')
}

function calculateCheckCode(id: string): string {
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const checkCodeMap = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += parseInt(id[i], 10) * weights[i];
  }
  const mod = sum % 11;
  return checkCodeMap[mod];
}

function generateIdno(sex: Sex): string {
  const birth = generateRandomDate();
  const area = generateAreaCode();
  const sequence = generateSequenceCode(sex);
  const idWithoutCheckCode = area + birth + sequence;
  const checkCode = calculateCheckCode(idWithoutCheckCode);
  return idWithoutCheckCode + checkCode;
}


const genDataTool = {
  getPhoneNum: () => faker.helpers.fromRegExp('1[3456789][0-9]{9}'),
  getIdno: (sex: Sex) => generateIdno(sex),
  getName: () => faker.person.fullName()
}

export default genDataTool;
