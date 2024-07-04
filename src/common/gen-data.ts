import dayjs from 'dayjs'
import _ from 'lodash-es';
import { fakerZH_CN as faker } from '@faker-js/faker';
import type { Sex } from './type';
import regions from './area-code.json'


function generateRandomDate(ageMin=0, ageMax=0): string {
  let age: number;
  if ((ageMin == 0 && ageMax == 0) || ageMin > ageMax){
    age = _.random(35, 80)
  } else {
    age = _.random(ageMin, ageMax);
  }
  const year = dayjs().year() - age;
  const month = _.random(1, 12); // 月份1到12
  const day = _.random(1, dayjs(`${year}-${month}`, 'YY-MM').endOf('month').date())
  return `${year}${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`; // YYYYMMDD
}

function generateAreaCode(): string {
  // 这里应该使用真实的行政区划代码列表，以下仅为示例
  const provinceCodes: string[] = Object.keys(regions);
  return _.sample(provinceCodes) as string;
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
  getPhoneNum: () => _.sample([
    faker.helpers.fromRegExp('13[0-9]{9}'),
    faker.helpers.fromRegExp('15[0|3|6|7|8|9][0-9]{8}'),
    faker.helpers.fromRegExp('18[8|9][0-9]{8}')
  ]),
  getIdno: (sex: Sex) => generateIdno(sex),
  getName: () => faker.person.fullName(),
  getRandomItem: (itemList: string[]) => _.sample(itemList) ?? ''
}

export default genDataTool;