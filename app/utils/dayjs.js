import dayjs from "dayjs";
import "dayjs/locale/ko"; // 한국어 요일 등을 위해 필요
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

// 플러그인 장착
dayjs.extend(utc);
dayjs.extend(timezone);

// 기본 타임존을 'Asia/Seoul'로 설정
dayjs.tz.setDefault("Asia/Seoul");
dayjs.locale("ko");

export default dayjs;
